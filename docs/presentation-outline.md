# Presentation Outline — Architecture & Design Phase
**Project:** AI-Powered Research Assistant with Multi-Agent RAG for Literature Review and Research Gap Identification

> Submit as a link (Google Slides / Canva / PowerPoint online). ~8–10 slides.

---

### Slide 1 — Title
- Project name + your name, student ID, supervisor
- One line: *"A multi-agent AI system that reads research papers, summarizes them, compares methods, and finds research gaps."*

### Slide 2 — Objectives
- Design the overall solution architecture
- Define system workflows and data structures
- Prepare the foundation for implementation
- (Note: frontend UI is already built; this phase designs the backend)

### Slide 3 — System Architecture Diagram
- Insert **Diagram 1** (the layered architecture)
- 1-line caption per layer:
  - Frontend: React + Vite + Tailwind + Zustand
  - Backend: FastAPI running a LangGraph multi-agent pipeline
  - Data: ChromaDB (vectors) · PostgreSQL (records) · Gemini 2.0 Flash (LLM)

### Slide 4 — Technology Choices (why)
| Layer | Tech | Why |
|-------|------|-----|
| Frontend | React + Tailwind | Fast, component-based, professional UI |
| Backend | FastAPI (Python) | Async, great for AI/ML, auto API docs |
| Agents | LangGraph | Orchestrates multi-step agent workflows |
| Embeddings | BGE-M3 | Strong multilingual semantic search |
| Vector DB | ChromaDB | Lightweight, local, easy RAG setup |
| Relational DB | PostgreSQL | Reliable structured storage |
| LLM | Gemini 2.0 Flash | Fast, capable, free tier for students |

### Slide 5 — The 5 Agents (the core idea)
- **Retrieval** → finds the most relevant paper chunks
- **Summarization** → extracts key findings per paper
- **Comparison** → builds a cross-paper table (methods, datasets, results)
- **Gap Detection** → identifies under-explored areas
- **Report** → writes the final literature review

### Slide 6 — Workflow Diagram
- Insert **Diagram 2** (the user workflow)
- Stress the 3 phases: build knowledge base → ask & analyze → deliver results

### Slide 7 — Data Structures / Database Schema
- Insert **Diagram 3** (the ER diagram)
- Explain the two-store design:
  - PostgreSQL = structured records (projects, papers, summaries, gaps, reports)
  - ChromaDB = paper text + embeddings for semantic search
  - They join on `paper_id`

### Slide 8 — Database Running (proof) [REQUIRED]
- Screenshot of PostgreSQL running locally:
  - pgAdmin / DBeaver showing the tables, OR
  - terminal: `psql` with `\dt` listing tables + a `SELECT * FROM projects;`
- Optionally a screenshot of ChromaDB collection count
- See "How to demo the DB" notes below

### Slide 9 — UI Preview (you already have this!)
- 2–3 screenshots of your built frontend (Dashboard, Upload, Literature Review)
- Shows the design the backend will plug into

### Slide 10 — Next Steps
- Implement FastAPI endpoints
- Wire LangGraph agents to Gemini + ChromaDB
- Replace the frontend's mock store with real API calls

---

## How to demo "the database running on a machine"

**Option A — PostgreSQL with a GUI (easiest to show):**
1. Install PostgreSQL + pgAdmin (or DBeaver).
2. Create a database `research_assistant`.
3. Run `docs/schema.sql` to create the tables.
4. Insert one sample row, then screenshot the table list + a query result.

**Option B — Terminal:**
```bash
psql -U postgres -d research_assistant
\dt                         -- lists all tables
SELECT * FROM projects;     -- shows rows
```

**Option C — Quick start with Docker (no install):**
```bash
docker run --name research-db -e POSTGRES_PASSWORD=pass \
  -e POSTGRES_DB=research_assistant -p 5432:5432 -d postgres
```
Then connect with DBeaver and run the schema. Screenshot it running.
