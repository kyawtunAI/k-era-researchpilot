# Backend — AI Research Assistant API

FastAPI service connecting the React frontend to **PostgreSQL** and **ChromaDB**.

## Setup (Windows PowerShell)

```powershell
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt

# configure your database password
copy .env.example .env
# then edit .env and set YOUR_PASSWORD in DATABASE_URL
```

## 1. Test the database connections
Make sure PostgreSQL is running and you ran docs/schema.sql first.
```powershell
python test_connection.py
```
Expect: `PostgreSQL : CONNECTED` with your tables listed, and `ChromaDB : CONNECTED`.

## 2. Run the API server
```powershell
uvicorn app.main:app --reload
```
- API:        http://localhost:8000
- Live docs:  http://localhost:8000/docs   ← interactive Swagger UI

## Key endpoints
Everything except `/health` and `/auth/*` requires a Bearer token, and only ever
returns the logged-in user's own data.

**Auth**
| Method | Path | Purpose |
|--------|------|---------|
| POST | /auth/register | create an account → token |
| POST | /auth/login | log in (JSON) → token |
| POST | /auth/token | form login (for the Swagger **Authorize** button; use your email as the username) |
| GET | /auth/me | the current user |

**Data**
| Method | Path | Purpose |
|--------|------|---------|
| GET | /health | both DBs reachable? |
| GET | /stats | dashboard counts |
| GET / POST | /projects | list / create projects |
| PATCH / DELETE | /projects/{id} | rename / delete (cascades to ChromaDB) |
| GET | /papers?project_id= | list a project's papers |
| POST | /papers/upload | upload a PDF → text → ChromaDB chunks |
| DELETE | /papers/{id} | delete a paper (clears its chunks) |
| GET | /gaps?project_id= | list research gaps |
| GET | /search?q= | semantic search in ChromaDB |

**AI (per-user BYOK)**
| Method | Path | Purpose |
|--------|------|---------|
| GET / POST | /llm | read / save THIS user's AI provider + key |
| GET | /llm/models | installed Ollama models + recommended ones |
| POST | /llm/pull | download an Ollama model (progress at /llm/pull/status) |
| POST | /chat | grounded RAG answer (saves the conversation) |
| GET / DELETE | /chat/history?project_id= | read / clear a project's chat history |
| POST | /projects/{id}/summarize | summarise papers (`?force=true` re-does all) |
| GET | /summaries?project_id= | saved summaries |
| POST | /projects/{id}/compare | comparison table (Markdown) |
| GET | /projects/{id}/comparison | saved comparison |
| POST | /projects/{id}/gaps | detect research gaps (`?force=true`) |
| POST | /projects/{id}/report | literature review (`?force=true`) |
| GET | /reports?project_id= | saved report |
| POST | /projects/{id}/analyze | full LangGraph pipeline in one call |

## Structure
```
backend/
├── app/
│   ├── config.py        settings from .env
│   ├── database.py      PostgreSQL engine + session
│   ├── models.py        ORM models (7 tables)
│   ├── schemas.py       Pydantic request/response shapes
│   ├── auth.py          JWT tokens + bcrypt password hashing
│   ├── chroma_client.py ChromaDB client + helpers
│   ├── ingestion.py     PDF → text → chunks
│   ├── llm.py           AI provider layer (Ollama / Gemini / any OpenAI-compatible API)
│   ├── agents.py        the 5 agents + markdown clean-up
│   ├── pipeline.py      LangGraph orchestration of the agents
│   └── main.py          FastAPI app + endpoints
├── test_connection.py   verifies both DBs
└── requirements.txt
```

## AI configuration (BYOK)
Each user picks their own AI in the app sidebar and it is saved to **their account**
(`users.llm_provider` / `llm_api_key` / `llm_base_url` / `llm_model`):
- **ollama** — free, local, no key.
- **gemini** — the user's own Google key.
- **openai** — any OpenAI-compatible API (OpenAI, OpenRouter, Groq, Together, …)
  via base URL + key + model.

The `.env` values are only the default for a user who hasn't chosen yet. For a hosted
BYOK deploy set `ENABLE_LOCAL_MODELS=false` and leave `GEMINI_API_KEY` empty.
