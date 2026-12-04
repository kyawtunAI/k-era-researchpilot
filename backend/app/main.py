"""FastAPI application — REST endpoints wired to PostgreSQL and ChromaDB."""
from fastapi import BackgroundTasks, Depends, FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy import func
from sqlalchemy.orm import Session

from . import models, schemas, chroma_client, auth, ingestion, agents, llm, pipeline
from .config import settings
from .database import get_db, engine, Base, SessionLocal


def _owned_project(project_id, db, current):
    project = db.query(models.Project).get(project_id)
    if not project or project.user_id != current.id:
        raise HTTPException(404, "Project not found")
    return project


def _cfg(current):
    """The current user's BYOK LLM config (their own provider + key)."""
    return llm.resolve_cfg(current)


def _invalidate_analysis(db, project_id):
    """A paper was added/removed → the project-level AI output no longer covers all
    papers. Clear it so the agents re-run over the full, current set of papers.
    Per-paper summaries are kept (they're still valid for their own paper)."""
    proj = db.query(models.Project).get(project_id)
    if proj:
        proj.comparison_text = None
        proj.status = "processing"
    for g in db.query(models.ResearchGap).filter(models.ResearchGap.project_id == project_id).all():
        db.delete(g)
    for r in db.query(models.Report).filter(models.Report.project_id == project_id).all():
        db.delete(r)
    db.commit()


def _paper_dicts(db, project_id):
    """Collect {title, summary} for a project's papers (for the analysis agents)."""
    out = []
    papers = db.query(models.Paper).filter(models.Paper.project_id == project_id).all()
    for p in papers:
        summ = db.query(models.Summary).filter(models.Summary.paper_id == p.id).first()
        out.append({"title": p.filename, "summary": summ.summary_text if summ else (p.raw_text or "")[:1500]})
    return out

app = FastAPI(title="K-Era ResearchPilot API", version="1.0.0")

# Create any missing tables on startup (idempotent). Lets a brand-new database —
# e.g. a fresh Render/Neon Postgres — work with no manual migration step.
Base.metadata.create_all(bind=engine)

# Allow the React dev server to call this API from the browser.
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---- Health ---------------------------------------------------------------
@app.api_route("/health", methods=["GET", "HEAD"])
def health(db: Session = Depends(get_db)):
    """Confirms both databases are reachable."""
    db.execute(func.now())  # touches PostgreSQL
    return {
        "status": "ok", "postgres": "connected", "chroma_chunks": chroma_client.count(),
        "embedding_provider": settings.EMBEDDING_PROVIDER,
        "jina_key_set": bool(settings.JINA_API_KEY),
        "llm_provider": settings.LLM_PROVIDER,
        "openai_key_set": bool(settings.OPENAI_API_KEY),
    }


# ---- Stats (for the dashboard cards) --------------------------------------
@app.get("/stats")
def stats(db: Session = Depends(get_db), current=Depends(auth.get_current_user)):
    # Only count the logged-in user's data.
    proj_ids = [p.id for p in db.query(models.Project.id).filter(models.Project.user_id == current.id)]
    if not proj_ids:
        return {"projects": 0, "papers": 0, "reviews": 0, "gaps": 0}
    paper_ids = [p.id for p in db.query(models.Paper.id).filter(models.Paper.project_id.in_(proj_ids))]
    return {
        "projects": len(proj_ids),
        "papers": len(paper_ids),
        "reviews": db.query(models.Summary).filter(models.Summary.paper_id.in_(paper_ids)).count() if paper_ids else 0,
        "gaps": db.query(models.ResearchGap).filter(models.ResearchGap.project_id.in_(proj_ids)).count(),
    }


# ---- Auth -----------------------------------------------------------------
@app.post("/auth/register", response_model=schemas.TokenResponse, status_code=201)
def register(payload: schemas.UserCreate, db: Session = Depends(get_db)):
    if db.query(models.User).filter(models.User.email == payload.email).first():
        raise HTTPException(400, "Email already registered")
    user = models.User(
        name=payload.name, email=payload.email,
        password_hash=auth.hash_password(payload.password), role=payload.role,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return {"access_token": auth.create_access_token(user.id), "user": user}


@app.post("/auth/login", response_model=schemas.TokenResponse)
def login(payload: schemas.LoginRequest, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == payload.email).first()
    if not user or not auth.verify_password(payload.password, user.password_hash):
        raise HTTPException(401, "Incorrect email or password")
    return {"access_token": auth.create_access_token(user.id), "user": user}


@app.get("/auth/me", response_model=schemas.UserOut)
def me(current=Depends(auth.get_current_user)):
    return current


@app.post("/auth/token")
def login_form(form: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    """Form-based login used by the Swagger 'Authorize' button. Use your email as the username."""
    user = db.query(models.User).filter(models.User.email == form.username).first()
    if not user or not auth.verify_password(form.password, user.password_hash):
        raise HTTPException(401, "Incorrect email or password")
    return {"access_token": auth.create_access_token(user.id), "token_type": "bearer"}


# ---- Users ----------------------------------------------------------------
@app.get("/users", response_model=list[schemas.UserOut])
def list_users(db: Session = Depends(get_db)):
    return db.query(models.User).all()


# ---- Projects -------------------------------------------------------------
@app.get("/projects", response_model=list[schemas.ProjectOut])
def list_projects(db: Session = Depends(get_db), current=Depends(auth.get_current_user)):
    projects = (db.query(models.Project)
                  .filter(models.Project.user_id == current.id)
                  .order_by(models.Project.created_at.desc()).all())
    for p in projects:
        p.paper_count = db.query(models.Paper).filter(models.Paper.project_id == p.id).count()
    return projects


@app.post("/projects", response_model=schemas.ProjectOut, status_code=201)
def create_project(payload: schemas.ProjectBase, db: Session = Depends(get_db),
                   current=Depends(auth.get_current_user)):
    project = models.Project(name=payload.name, status=payload.status, user_id=current.id)
    db.add(project)
    db.commit()
    db.refresh(project)
    project.paper_count = 0
    return project


@app.get("/projects/{project_id}", response_model=schemas.ProjectOut)
def get_project(project_id: int, db: Session = Depends(get_db)):
    project = db.query(models.Project).get(project_id)
    if not project:
        raise HTTPException(404, "Project not found")
    project.paper_count = db.query(models.Paper).filter(models.Paper.project_id == project_id).count()
    return project


@app.patch("/projects/{project_id}", response_model=schemas.ProjectOut)
def update_project(project_id: int, payload: schemas.ProjectUpdate,
                   db: Session = Depends(get_db), current=Depends(auth.get_current_user)):
    project = db.query(models.Project).get(project_id)
    if not project or project.user_id != current.id:
        raise HTTPException(404, "Project not found")
    if payload.name is not None:
        project.name = payload.name
    if payload.status is not None:
        project.status = payload.status
    db.commit()
    db.refresh(project)
    project.paper_count = db.query(models.Paper).filter(models.Paper.project_id == project_id).count()
    return project


@app.delete("/projects/{project_id}", status_code=204)
def delete_project(project_id: int, db: Session = Depends(get_db),
                   current=Depends(auth.get_current_user)):
    project = db.query(models.Project).get(project_id)
    if not project or project.user_id != current.id:
        raise HTTPException(404, "Project not found")
    db.delete(project)            # cascades to papers, summaries, gaps, reports
    db.commit()
    chroma_client.delete_by_project(project_id)        # remove its vector chunks


# ---- Papers ---------------------------------------------------------------
@app.get("/papers", response_model=list[schemas.PaperOut])
def list_papers(project_id: int | None = None, db: Session = Depends(get_db),
                current=Depends(auth.get_current_user)):
    q = db.query(models.Paper).join(models.Project).filter(models.Project.user_id == current.id)
    if project_id is not None:
        q = q.filter(models.Paper.project_id == project_id)
    return q.order_by(models.Paper.uploaded_at.desc()).all()


@app.post("/papers", response_model=schemas.PaperOut, status_code=201)
def create_paper(payload: schemas.PaperCreate, db: Session = Depends(get_db)):
    if not db.query(models.Project).get(payload.project_id):
        raise HTTPException(404, "Project not found")
    paper = models.Paper(
        project_id=payload.project_id, filename=payload.filename,
        file_size=payload.file_size, status=payload.status,
    )
    db.add(paper)
    db.commit()
    db.refresh(paper)
    return paper


@app.delete("/papers/{paper_id}", status_code=204)
def delete_paper(paper_id: int, db: Session = Depends(get_db),
                 current=Depends(auth.get_current_user)):
    paper = db.query(models.Paper).get(paper_id)
    if not paper:
        raise HTTPException(404, "Paper not found")
    # ownership check via the parent project
    project = db.query(models.Project).get(paper.project_id)
    if not project or project.user_id != current.id:
        raise HTTPException(404, "Paper not found")
    project_id = paper.project_id
    db.delete(paper)              # cascades to its summaries
    db.commit()
    chroma_client.delete_by_paper(paper_id)   # remove this paper's vector chunks
    _invalidate_analysis(db, project_id)      # remaining analysis is now stale


def _ingest_paper(paper_id: int, project_id: int, data: bytes):
    """Extract → chunk → embed a paper, in the background (own DB session).

    Runs after the upload response is sent, so a large PDF can take as long as
    it needs without timing out the HTTP request. The paper's status moves from
    'processing' to 'ready' (or 'error'); the frontend polls for it."""
    db = SessionLocal()
    try:
        paper = db.query(models.Paper).get(paper_id)
        if not paper:
            return
        try:
            text = ingestion.extract_text(data)
            chunks = ingestion.chunk_text(text)
            if chunks:
                chroma_client.add_chunks([
                    {"id": f"paper{paper.id}_chunk{i}", "text": c,
                     "paper_id": paper.id, "project_id": project_id, "page": 0}
                    for i, c in enumerate(chunks)
                ])
            paper.raw_text = text[:100000]   # keep a capped copy in PostgreSQL
            paper.status = "ready"
            db.commit()
            # A new paper changes the whole picture — drop stale analysis so the
            # agents re-run over the new full set of papers.
            _invalidate_analysis(db, project_id)
        except Exception as e:  # noqa: BLE001
            import traceback
            traceback.print_exc()
            print(f"[ingest] paper {paper_id} FAILED: {e!r}", flush=True)
            paper.status = "error"
            db.commit()
    finally:
        db.close()


@app.post("/papers/upload", response_model=schemas.PaperOut, status_code=201)
async def upload_paper(
    background_tasks: BackgroundTasks,
    project_id: int = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current=Depends(auth.get_current_user),
):
    """Save an uploaded PDF, then extract/chunk/embed it in the background."""
    project = db.query(models.Project).get(project_id)
    if not project or project.user_id != current.id:
        raise HTTPException(404, "Project not found")

    data = await file.read()
    paper = models.Paper(
        project_id=project_id, filename=file.filename,
        file_size=len(data), status="processing",
    )
    db.add(paper)
    db.commit()
    db.refresh(paper)

    # Heavy work runs after the response is sent — no request timeout on big PDFs.
    background_tasks.add_task(_ingest_paper, paper.id, project_id, data)
    return paper


# ---- Research gaps --------------------------------------------------------
@app.get("/gaps", response_model=list[schemas.GapOut])
def list_gaps(project_id: int | None = None, db: Session = Depends(get_db)):
    q = db.query(models.ResearchGap)
    if project_id is not None:
        q = q.filter(models.ResearchGap.project_id == project_id)
    return q.all()


# ---- ChromaDB (vector search) ---------------------------------------------
@app.get("/search")
def semantic_search(q: str, project_id: int | None = None, k: int = 3):
    """Semantic retrieval over paper chunks — the Retrieval agent in miniature."""
    return {"query": q, "results": chroma_client.search(q, n_results=k, project_id=project_id)}


# ===========================================================================
#  STEP 8 — AI PIPELINE (multi-agent, provider-switchable)
# ===========================================================================
from pydantic import BaseModel


class ChatRequest(BaseModel):
    project_id: int
    message: str


import re as _re


def _parse_gaps(raw: str) -> list[dict]:
    """Parse gaps written as GAP/DESC/FUTURE/CONFIDENCE blocks (with a lenient fallback)."""
    gaps = []
    # Primary: structured blocks starting with "GAP:"
    blocks = _re.split(r"(?im)^\s*GAP\s*:\s*", raw)
    for b in blocks:
        b = b.strip()
        if not b:
            continue
        title = b.splitlines()[0].strip(" *#`").strip()
        dm = _re.search(r"(?ims)^\s*DESC\s*:\s*(.+?)(?=^\s*(?:FUTURE|CONFIDENCE)\s*:|\Z)", b)
        fm = _re.search(r"(?ims)^\s*FUTURE\s*:\s*(.+?)(?=^\s*CONFIDENCE\s*:|\Z)", b)
        cm = _re.search(r"(?i)CONFIDENCE\s*:\s*(high|medium|low)", b)
        desc = (dm.group(1).strip() if dm else "").strip(" *#`")
        fut = (fm.group(1).strip() if fm else "").strip(" *#`")
        conf = cm.group(1).capitalize() if cm else "Medium"
        full = desc + (f"\n\n**Future research:** {fut}" if fut else "")
        if title and _re.search(r"[a-z]", title, _re.I):
            gaps.append({"title": title[:255], "description": full, "confidence": conf})
    if gaps:
        return gaps[:6]

    # Fallback: numbered / bulleted lines
    for line in raw.splitlines():
        line = line.strip()
        if len(line) < 8:
            continue
        conf = "Medium"
        cm = _re.search(r"(high|medium|low)", line, _re.I)
        if cm:
            conf = cm.group(1).capitalize()
        line = _re.sub(r"^\s*(?:[#*\-]|\d+[\.\)])\s*", "", line)
        title, desc = (line.split(":", 1) + [""])[:2] if ":" in line else (line, "")
        title = _re.sub(r"\s*\(?(confidence\s*:?\s*)?(high|medium|low)\)?\.?$", "", title, flags=_re.I).strip(" *#`")
        desc = desc.strip(" *#`")
        if title and not _re.match(r"(?i)(here|sure|i['’]?m|what|okay|research gaps|based on|the following|please)", title):
            gaps.append({"title": title[:255], "description": desc, "confidence": conf})
    return gaps[:6]


@app.get("/llm")
def llm_status(current=Depends(auth.get_current_user)):
    """The current user's active AI config. `own_key` is True only when the user
    has saved their OWN key (BYOK); otherwise they're on the app's shared key."""
    info = llm.provider_info(_cfg(current))
    info["own_key"] = bool(getattr(current, "llm_api_key", None))
    return info


class LLMConfig(BaseModel):
    provider: str | None = None          # "ollama" | "gemini" | "openai"
    api_key: str | None = None           # the user's OWN key (any provider)
    base_url: str | None = None          # OpenAI-compatible endpoint
    model: str | None = None             # model name
    # backward-compatible aliases (old UI field names)
    gemini_api_key: str | None = None
    ollama_model: str | None = None


# Curated "best performance" local models the user can pull with `ollama pull <name>`.
RECOMMENDED_MODELS = [
    {"name": "qwen2.5:7b",  "label": "Qwen2.5 7B",  "note": "Best overall quality (~8 GB RAM)"},
    {"name": "llama3.1:8b", "label": "Llama 3.1 8B", "note": "Strong all-round model"},
    {"name": "gemma2:9b",   "label": "Gemma 2 9B",   "note": "High quality, heavier"},
    {"name": "mistral:7b",  "label": "Mistral 7B",   "note": "Fast and solid"},
    {"name": "qwen2.5:3b",  "label": "Qwen2.5 3B",   "note": "Great quality, lighter"},
    {"name": "llama3.2:3b", "label": "Llama 3.2 3B", "note": "Fast, low RAM"},
    {"name": "phi3:medium", "label": "Phi-3 Medium", "note": "Good reasoning"},
]


@app.post("/llm")
def set_llm(cfg: LLMConfig, db: Session = Depends(get_db), current=Depends(auth.get_current_user)):
    """Save THIS user's AI config (BYOK). Stored on their account, used for their requests."""
    provider = (cfg.provider or current.llm_provider or "ollama").lower()
    if provider not in ("ollama", "gemini", "openai"):
        raise HTTPException(400, "provider must be 'ollama', 'gemini' or 'openai'")
    # accept both new and legacy field names
    api_key = cfg.api_key if cfg.api_key is not None else cfg.gemini_api_key
    model = cfg.model if cfg.model is not None else cfg.ollama_model

    switching = cfg.provider is not None and provider != (current.llm_provider or "").lower()
    if switching:
        # clear the previous provider's leftovers so configs never cross over
        current.llm_api_key = None
        current.llm_base_url = None
        current.llm_model = None

    current.llm_provider = provider
    if api_key is not None:
        current.llm_api_key = api_key.strip() or None
    if cfg.base_url is not None:
        current.llm_base_url = cfg.base_url.strip() or None
    if model is not None:
        current.llm_model = model.strip() or None
    db.commit()
    db.refresh(current)

    info = llm.provider_info(_cfg(current))
    if provider in ("gemini", "openai") and not info["key_set"]:
        raise HTTPException(400, f"Switched to {provider} but no API key is set. Provide your api_key.")
    return info


@app.get("/llm/models")
def llm_models(current=Depends(auth.get_current_user)):
    """List installed local models + the recommended ones to pull."""
    return {
        "installed": llm.list_ollama_models(),
        "current": _cfg(current)["model"],
        "recommended": RECOMMENDED_MODELS,
    }


class PullRequest(BaseModel):
    name: str


@app.post("/llm/pull")
def pull_model(req: PullRequest, current=Depends(auth.get_current_user)):
    """Start downloading a local model (progress via /llm/pull/status)."""
    llm.pull_model(req.name)
    return {"started": True, "name": req.name}


@app.get("/llm/pull/status")
def pull_status(name: str, current=Depends(auth.get_current_user)):
    return llm.pull_status(name)


@app.post("/chat")
def chat(payload: ChatRequest, db: Session = Depends(get_db),
         current=Depends(auth.get_current_user)):
    """Research Chat — grounded RAG answer over the project's papers.

    Provides each paper's opening (title/authors/dates/abstract) + summary so the
    assistant can answer metadata questions, not only semantic-match ones.
    """
    _owned_project(payload.project_id, db, current)
    papers = db.query(models.Paper).filter(models.Paper.project_id == payload.project_id).all()
    papers_context = []
    for p in papers:
        summ = db.query(models.Summary).filter(models.Summary.paper_id == p.id).first()
        papers_context.append({
            "filename": p.filename,
            "head": (p.raw_text or "")[:agents.HEAD_CHARS],
            "summary": summ.summary_text if summ else None,
        })
    # Save the user's message first, so it is never lost even if the AI call fails.
    db.add(models.ChatMessage(project_id=payload.project_id, role="user", content=payload.message))
    db.commit()
    try:
        result = agents.answer_question(payload.message, payload.project_id, papers_context, cfg=_cfg(current))
    except Exception as e:  # noqa: BLE001
        raise HTTPException(503, str(e))
    db.add(models.ChatMessage(project_id=payload.project_id, role="assistant", content=result["answer"]))
    db.commit()
    return result


@app.get("/chat/history")
def chat_history(project_id: int, db: Session = Depends(get_db),
                 current=Depends(auth.get_current_user)):
    """This project's saved conversation, oldest first (survives logout)."""
    _owned_project(project_id, db, current)
    rows = (db.query(models.ChatMessage)
              .filter(models.ChatMessage.project_id == project_id)
              .order_by(models.ChatMessage.id.asc()).all())
    return [{"id": m.id, "role": m.role, "content": m.content,
             "created_at": m.created_at.isoformat() if m.created_at else None} for m in rows]


@app.delete("/chat/history", status_code=204)
def clear_chat_history(project_id: int, db: Session = Depends(get_db),
                       current=Depends(auth.get_current_user)):
    """Clear this project's conversation."""
    _owned_project(project_id, db, current)
    db.query(models.ChatMessage).filter(models.ChatMessage.project_id == project_id).delete()
    db.commit()


@app.post("/projects/{project_id}/summarize")
def summarize(project_id: int, force: bool = False, db: Session = Depends(get_db),
              current=Depends(auth.get_current_user)):
    """Summarise every paper in the project. Cached: skips papers already summarised."""
    _owned_project(project_id, db, current)
    papers = db.query(models.Paper).filter(models.Paper.project_id == project_id).all()
    results = []
    for paper in papers:
        existing = db.query(models.Summary).filter(models.Summary.paper_id == paper.id).first()
        if existing and not force:
            results.append({"paper_id": paper.id, "cached": True, "summary": existing.summary_text})
            continue
        try:
            out = agents.summarize_paper(paper.filename, paper.raw_text, cfg=_cfg(current))
        except Exception as e:  # noqa: BLE001
            raise HTTPException(503, str(e))
        if existing:
            existing.summary_text, existing.key_findings = out["summary"], out["key_findings"]
        else:
            existing = models.Summary(paper_id=paper.id, summary_text=out["summary"], key_findings=out["key_findings"])
            db.add(existing)
        db.commit()
        results.append({"paper_id": paper.id, "cached": False, "summary": out["summary"]})
    return {"count": len(results), "summaries": results}


@app.get("/summaries")
def list_summaries(project_id: int, db: Session = Depends(get_db),
                   current=Depends(auth.get_current_user)):
    _owned_project(project_id, db, current)
    rows = (db.query(models.Summary, models.Paper.filename).join(models.Paper)
              .filter(models.Paper.project_id == project_id).all())
    return [{"id": r.Summary.id, "paper_id": r.Summary.paper_id, "filename": r.filename,
             "summary_text": r.Summary.summary_text, "key_findings": r.Summary.key_findings} for r in rows]


@app.post("/projects/{project_id}/gaps")
def make_gaps(project_id: int, force: bool = False, db: Session = Depends(get_db),
              current=Depends(auth.get_current_user)):
    """Detect research gaps from the papers' summaries. Cached unless force=true."""
    proj = _owned_project(project_id, db, current)
    existing = db.query(models.ResearchGap).filter(models.ResearchGap.project_id == project_id).all()
    if existing and not force:
        return {"cached": True, "gaps": [{"title": g.title, "description": g.description, "confidence": g.confidence} for g in existing]}
    papers = _paper_dicts(db, project_id)
    if not papers:
        raise HTTPException(400, "No papers to analyse. Upload papers first.")
    try:
        raw = agents.detect_gaps(papers, cfg=_cfg(current))
    except Exception as e:  # noqa: BLE001
        raise HTTPException(503, str(e))
    for g in existing:
        db.delete(g)
    parsed = _parse_gaps(raw)
    for g in parsed:
        db.add(models.ResearchGap(project_id=project_id, title=g["title"][:255],
                                  description=g["description"], confidence=g["confidence"][:10]))
    db.commit()
    return {"cached": False, "gaps": parsed, "raw": raw}


@app.post("/projects/{project_id}/compare")
def make_compare(project_id: int, db: Session = Depends(get_db),
                 current=Depends(auth.get_current_user)):
    """Compare the project's papers (returns + saves a Markdown table)."""
    proj = _owned_project(project_id, db, current)
    papers = _paper_dicts(db, project_id)
    if not papers:
        raise HTTPException(400, "No papers to compare. Upload papers first.")
    try:
        content = agents.compare_papers(papers, cfg=_cfg(current))
    except Exception as e:  # noqa: BLE001
        raise HTTPException(503, str(e))
    proj.comparison_text = content
    db.commit()
    return {"comparison": content}


@app.get("/projects/{project_id}/comparison")
def get_comparison(project_id: int, db: Session = Depends(get_db),
                   current=Depends(auth.get_current_user)):
    proj = _owned_project(project_id, db, current)
    # clean on read too, so comparisons saved before the fix still render as tables
    return {"comparison": agents.clean_markdown(proj.comparison_text) if proj.comparison_text else None}


@app.post("/projects/{project_id}/report")
def make_report(project_id: int, force: bool = False, db: Session = Depends(get_db),
                current=Depends(auth.get_current_user)):
    """Generate a full literature-review report. Cached unless force=true."""
    proj = _owned_project(project_id, db, current)
    existing = db.query(models.Report).filter(models.Report.project_id == project_id).first()
    if existing and not force:
        return {"cached": True, "content": existing.content}
    papers = _paper_dicts(db, project_id)
    if not papers:
        raise HTTPException(400, "No papers to analyse. Upload papers first.")
    gaps = db.query(models.ResearchGap).filter(models.ResearchGap.project_id == project_id).all()
    gaps_text = "\n".join(f"- {g.title}: {g.description}" for g in gaps) or "None detected yet."
    try:
        content = agents.generate_report(proj.name, papers, gaps_text, cfg=_cfg(current))
    except Exception as e:  # noqa: BLE001
        raise HTTPException(503, str(e))
    if existing:
        existing.content = content
    else:
        db.add(models.Report(project_id=project_id, content=content))
    db.commit()
    return {"cached": False, "content": content}


@app.get("/reports")
def get_report(project_id: int, db: Session = Depends(get_db),
               current=Depends(auth.get_current_user)):
    _owned_project(project_id, db, current)
    r = db.query(models.Report).filter(models.Report.project_id == project_id).first()
    return {"content": agents.clean_markdown(r.content) if r and r.content else None}


@app.post("/projects/{project_id}/analyze")
def analyze(project_id: int, db: Session = Depends(get_db),
            current=Depends(auth.get_current_user)):
    """Run the FULL LangGraph pipeline: summarize -> (compare | gaps) -> report.
    Saves summaries, gaps and the report to the database."""
    proj = _owned_project(project_id, db, current)
    papers = db.query(models.Paper).filter(models.Paper.project_id == project_id).all()
    if not papers:
        raise HTTPException(400, "No papers to analyse. Upload papers first.")

    inputs = [{"title": p.filename, "raw_text": p.raw_text or ""} for p in papers]
    try:
        result = pipeline.run_analysis(proj.name, inputs, cfg=_cfg(current))   # <-- LangGraph runs here
    except Exception as e:  # noqa: BLE001
        raise HTTPException(503, str(e))

    # persist summaries (match back to papers by filename order)
    by_title = {p.filename: p for p in papers}
    for s in result.get("summaries", []):
        paper = by_title.get(s["title"])
        if not paper:
            continue
        row = db.query(models.Summary).filter(models.Summary.paper_id == paper.id).first()
        if row:
            row.summary_text, row.key_findings = s["summary"], s["key_findings"]
        else:
            db.add(models.Summary(paper_id=paper.id, summary_text=s["summary"], key_findings=s["key_findings"]))

    # persist gaps (replace old)
    for g in db.query(models.ResearchGap).filter(models.ResearchGap.project_id == project_id).all():
        db.delete(g)
    gaps_parsed = _parse_gaps(result.get("gaps", ""))
    for g in gaps_parsed:
        db.add(models.ResearchGap(project_id=project_id, title=g["title"][:255],
                                  description=g["description"], confidence=g["confidence"][:10]))

    # persist report
    rep = db.query(models.Report).filter(models.Report.project_id == project_id).first()
    if rep:
        rep.content = result.get("report", "")
    else:
        db.add(models.Report(project_id=project_id, content=result.get("report", "")))

    proj.status = "completed"
    db.commit()
    return {
        "summaries": len(result.get("summaries", [])),
        "comparison": result.get("comparison", ""),
        "gaps": gaps_parsed,
        "report": result.get("report", ""),
    }
