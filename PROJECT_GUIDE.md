# Project Guide — AI Research Assistant (Simple Explanation)

A simple, short explanation of the whole project and what each part does.
Updated as each step is finished.

---

## What this project is
An AI assistant that reads research papers (PDFs), then summarizes them,
compares them, finds research gaps, and writes a literature review.

**Two main parts:**
- **Frontend** = the website you see and click (React).
- **Backend** = the server that saves data and runs the AI (FastAPI + Python).
- **Databases** = where data is stored (PostgreSQL + ChromaDB).

---

## How it fits together (simple)
```
You (browser) → Frontend (React) → Backend (FastAPI) → PostgreSQL (records)
                                                     → ChromaDB (paper meaning)
                                                     → AI: your own key
                                                          (Gemini / OpenAI / OpenRouter / Groq)
                                                          or free local Ollama
```
The backend runs 5 AI agents (retrieve → summarize → compare + find gaps → report),
connected in the right order by LangGraph.

---

## Frontend files (folder: `frontend/src/`)
| File | What it does (short) |
|------|----------------------|
| `main.jsx` | Starts the app |
| `App.jsx` | Decides which page to show; checks if you are logged in |
| `index.css` | Global styles (colors, fonts) |
| `lib/api.js` | Talks to the backend (login, projects, upload, etc.); turns API errors into readable messages |
| `store/useAppStore.js` | Holds app data (projects, papers, stats); loads each project's own papers and remembers the selected project |
| `store/useAuthStore.js` | Holds login info (user + token) |
| `components/Sidebar.jsx` | Left menu + user profile + logout |
| `components/PageHeader.jsx` | Top bar with breadcrumb |
| `components/ui/` | Small building blocks: Button, Input, Badge, Modal, Card |
| `pages/LoginPage.jsx` | Login / Sign up screen |
| `pages/DashboardPage.jsx` | Home: stats + recent projects |
| `pages/ProjectsPage.jsx` | List projects; create / rename / delete |
| `pages/UploadPage.jsx` | Upload PDF papers |
| `pages/ChatPage.jsx` | Chat with the AI — real RAG answers; history saved per project (survives logout) |
| `pages/LiteraturePage.jsx` | Paper summaries (real AI) + comparison view |
| `pages/GapsPage.jsx` | Research gaps — real AI gap-detection |
| `pages/ReportsPage.jsx` | Generate report (real AI) + download |
| `pages/SettingsPage.jsx` | API keys & settings form |
| `components/ModelSwitch.jsx` | Sidebar AI picker — free Ollama, or save YOUR OWN cloud key (any provider) |

---

## Backend files (folder: `backend/app/`)
| File | What it does (short) |
|------|----------------------|
| `config.py` | Reads settings from `.env` (DB password, etc.) |
| `database.py` | Connects to PostgreSQL |
| `models.py` | The 7 database tables as Python classes |
| `schemas.py` | The shape of data sent in/out of the API |
| `auth.py` | Password hashing + login tokens (JWT) |
| `chroma_client.py` | Connects to ChromaDB (the vector store) |
| `ingestion.py` | Reads a PDF, splits text, prepares it for embedding |
| `llm.py` | AI provider layer — free local Ollama, or the user's OWN cloud key (Gemini / OpenAI / OpenRouter / Groq / any OpenAI-compatible API) |
| `agents.py` | The 5 AI agents: summarize, compare, gaps, report, chat (+ `clean_markdown` so AI tables always render) |
| `pipeline.py` | LangGraph — runs the agents in the right order (graph) |
| `main.py` | All the API endpoints (login, projects, upload, search, AI, chat history, per-user AI key) |
| `test_connection.py` | Checks both databases are connected |

---

## Databases (simple)
- **PostgreSQL** = normal tables. Stores: users, projects, papers, summaries, gaps, reports,
  chat_messages (each project's saved conversation).
- **ChromaDB** = stores the *meaning* of paper text (as numbers) so the AI can search by meaning.

---

## Technology Stack

**Frontend (the website)**
| Technology | Purpose |
|------------|---------|
| React 19 | Builds the user interface |
| Vite 8 | Dev server + build tool |
| Tailwind CSS 4 | Styling (slate/charcoal design) |
| Zustand 5 | State management (app + auth data) |
| React Router 7 | Page navigation |
| react-dropzone | Drag-and-drop PDF upload |
| react-markdown | Renders AI chat replies |
| lucide-react | Icons |

**Backend (the server)**
| Technology | Purpose |
|------------|---------|
| Python 3.10 | Backend language |
| FastAPI | REST API framework |
| Uvicorn | Runs the API server |
| SQLAlchemy 2 | Talks to PostgreSQL (ORM) |
| psycopg2 | PostgreSQL driver |
| Pydantic | Validates request/response data |
| PyJWT + bcrypt | Login security (tokens + password hashing) |
| pypdf | Extracts text from PDFs |

**Databases**
| Technology | Purpose |
|------------|---------|
| PostgreSQL 18 | Structured data (users, projects, papers, gaps, reports) |
| ChromaDB | Vector store (paper text as embeddings) |

**AI / Machine Learning**
| Technology | Purpose | Status |
|------------|---------|--------|
| LangGraph | Orchestrates the 5-agent pipeline | done |
| Ollama | Free local LLM (no API cost) | done |
| Gemini 2.0 Flash | Cloud LLM — the user's own Google key | done |
| OpenAI-compatible API | ANY other provider with the user's own key (OpenAI, OpenRouter, Groq, Together, DeepSeek…) | done |
| BGE-M3 | Embedding model (upgrade from ChromaDB default) | planned |

**Tools**
| Technology | Purpose |
|------------|---------|
| pgAdmin | Visual tool to view PostgreSQL |
| Node.js / npm | Runs the frontend tooling |
| Git | Version control |

**Short summary:**
- Frontend: React + Vite + Tailwind CSS + Zustand
- Backend: FastAPI (Python) + SQLAlchemy + JWT auth
- Databases: PostgreSQL (relational) + ChromaDB (vector)
- AI: free local Ollama, or the user's own cloud key (any provider) · multi-agent pipeline

---

## Tech Stack Usage (how each part is used)

Short note on **why** each technology is in the project:

- **React + Vite** — builds the website the user clicks; Vite gives fast reload.
- **Tailwind CSS** — styles every page quickly with utility classes.
- **Zustand** — keeps app data (projects, papers, login) in one place on the screen.
- **FastAPI** — the server; every button in the app calls a FastAPI endpoint.
- **SQLAlchemy + psycopg2** — let Python read/write the PostgreSQL tables safely.
- **PostgreSQL** — stores the records: users, projects, papers, summaries, gaps, reports,
  chat messages.
- **JWT + bcrypt** — log users in and keep passwords safe (hashed, never plain).
- **pypdf** — reads the text out of uploaded PDF papers (extraction).
- **ChromaDB** — stores each paper's text as embeddings so the AI can search by meaning.
- **Ollama** — runs a free AI model on your own computer (no API cost).
- **Cloud AI (BYOK)** — the user's own key from any provider; the app never pays.
- **The 5 agents** — each does one job (retrieve, summarize, compare, find gaps, report),
  all grounded in your papers so answers stay factual.
- **LangGraph** — connects the agents into a graph and runs them in the correct order:
  summarize first, then compare and gaps in parallel, then report last (`/analyze`).

**Choosing the AI** — each user picks their own in the app sidebar (**AI Model**):
free local **Ollama**, or **Cloud API** with their own key. The `.env` values below are
only the *default* for a user who hasn't chosen yet:
```
LLM_PROVIDER=ollama    # default for a new user: ollama | gemini | openai
```

---

## Deployment & AI options

The app supports **two AI back ends** through one provider switch:
- **Ollama** — free, runs locally, no API cost (needs the Ollama app + a model).
- **Cloud API (BYOK)** — the user's own key for any provider (Gemini / OpenAI /
  OpenRouter / Groq / any OpenAI-compatible API). Easy and fast; the user pays their own.

### Two ways to ship the app
| | Hosted (cloud) | Self-hosted (local) |
|---|---|---|
| How users get it | Visit the website | Download & run on their PC |
| AI | Cloud API with the user's own key (any provider) | Ollama (free) **or** their own cloud key |
| Ease | Very easy — sign up + paste a key | Needs setup (see the Ollama guide) |
| Best for | Everyone | Users who want it completely free |

> Important: a **hosted web app cannot use each user's *local* Ollama** (the server
> can't reach the user's `localhost`). So the free-Ollama path is for **self-hosting /
> running locally**, and the hosted path uses each user's **own cloud key**.

### The deployment flag
One env var controls whether local-model options show in the UI:
```
ENABLE_LOCAL_MODELS=true    # self-hosted / local dev (default) — shows the Ollama switch
ENABLE_LOCAL_MODELS=false   # hosted cloud deploy — hides Ollama; cloud keys only
```
No code changes and no code deletion — the **same app** serves both by flipping this flag.
For a real hosted BYOK deploy also leave `GEMINI_API_KEY` **empty**, so every user must
supply their own key.

### Who pays for the cloud AI? — BYOK (this app's choice)
This app uses **BYOK (bring-your-own-key)**: each user saves **their own API key** on
their account, so **they pay their own usage and you (the developer) pay nothing** — no
billing system needed.

- Each user's key is stored **per-account** in the `users` table
  (`llm_provider`, `llm_api_key`, `llm_base_url`, `llm_model`) and used only for that
  user's requests — full per-user isolation.
- Users can bring a key from **any** provider:
  - **Gemini** (Google) — native.
  - **OpenAI / OpenRouter / Groq / Together / Mistral / DeepSeek / a local server** —
    all supported through the **OpenAI-compatible** protocol (pick the service, paste
    the key, choose a model). "OpenRouter" alone reaches hundreds of models with one key.
- Keys are stored server-side only (never sent to the browser); the API only ever
  reports whether a key is set, never the key itself.

> The old **app-owned key** model (you provide one key, you pay for everyone) is *not*
> used here — BYOK avoids all cost and billing work.

### Free setup guide for users
See `docs/ollama-free-setup-guide.md` — a simple, beginner-friendly guide for running
the app for free with Ollama.

### Suggested deployment tools
Frontend → Vercel · Backend (Docker) → Render/Railway · PostgreSQL → Neon · AI → Gemini.

---

## How to run it
1. **Backend:** `cd backend` → `venv\Scripts\activate` → `uvicorn app.main:app --reload`
2. **Frontend:** `cd frontend` → `npm run dev`
3. Open the site, log in, use the app.
4. Backend API docs: http://localhost:8000/docs

---

## Progress (steps completed)
- [x] **Step 1 — UI built** (all pages, design)
- [x] **Step 2 — Databases created** (PostgreSQL 7 tables + ChromaDB)
- [x] **Step 3 — Backend connected** (FastAPI talks to both databases)
- [x] **Step 4 — Login feature** (register / login / logout, per-user data isolation)
- [x] **Step 5 — Projects save to DB** (create / rename / delete, cascades to ChromaDB)
- [x] **Step 6 — Paper upload saves to DB** (PDF → text → ChromaDB chunks)
- [x] **Step 7 — Nice modals + connection indicator + paper delete (clears ChromaDB)**
- [x] **Step 8 — AI pipeline** — 5 agents + LangGraph. Verified: chat, summaries, gaps, report.
- [x] **Step 9 — AI wired to the pages** — Chat (RAG), Literature (summaries), Gaps, Reports all show real AI output with buttons.
- [x] **Step 10 — BYOK: any LLM provider, per user** — each user saves their OWN key
      (Gemini / OpenAI / OpenRouter / Groq / any OpenAI-compatible API) or uses free
      local Ollama. Keys stored per account; the developer pays nothing.
- [x] **Step 11 — Chat history + re-runnable agents** — every conversation is saved per
      project (survives logout); uploading/deleting a paper clears the stale
      comparison/gaps/report so every agent re-runs over the current papers.
- [x] **Step 12 — Correctness & polish pass** —
      per-project isolation (each project shows only its own papers; the selected
      project survives a refresh), AI tables always render properly, readable API
      errors, and a tidier AI-model switcher. Details below.
- [ ] **Step 13 — Final deploy** (cloud deploy, BGE-M3 embeddings, IEEE paper results)

**Everything above is verified working end-to-end** (frontend + backend + PostgreSQL +
ChromaDB + real AI output). No page uses mock data any more.

---

## What works now
**All real (database + AI):** login, projects, paper upload, dashboard stats, semantic
search, chat (RAG, history saved per project), paper summaries, comparison table,
research-gap detection, and literature-review reports (with PDF download).

**Still to do (Step 13):** cloud deployment, BGE-M3 embedding upgrade, and finishing the
IEEE paper with real evaluation results.

---

## Step 12 — what was fixed (and why)

Useful for the report: these were real defects found by testing the app end-to-end.

| Problem | Cause | Fix |
|---|---|---|
| A new project showed **another project's papers** | The paper list was fetched once at startup and never refreshed when the project changed | `loadPapers(projectId)` in the store; every project switch/create/delete reloads, so a project only ever shows its own papers |
| The selected project **reset on page refresh** | Startup always picked the newest project | The choice is saved per user and restored — but only after checking it still belongs to that user, so it can never point at someone else's project |
| The comparison table sometimes rendered as **raw text** | The AI wrapped its table in a ``` code fence (or indented it), so Markdown showed it literally | `clean_markdown()` strips fences/indentation and fixes spacing before rendering — applied to comparison, report and chat, and on read, so old saved data is fixed too |
| **"Could not summarize: [object Object]"** | A button passed React's click event into the `force` argument → the API rejected it (422), and the error object was printed raw | The button passes a real value; the API layer coerces it; API errors are now flattened into readable text |
| Sidebar AI switcher text **spilled outside its border** | Flex items default to `min-width:auto`, so the buttons refused to shrink and `truncate` never applied | Added `min-w-0`, shortened the labels, removed a redundant icon |

**Two agent behaviours worth knowing:**
- **Summarize** only processes papers that don't have a summary yet (so a newly
  uploaded paper is picked up); **Regenerate all** re-does every paper.
- **Gaps / Comparison / Report** always re-run over the project's *current* papers,
  and are cleared automatically whenever a paper is added or removed.

*This file is updated each time a step is completed.*
