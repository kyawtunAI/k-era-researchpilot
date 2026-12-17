# K-Era ResearchPilot

### 🚀 **[Live app → researchpilot.k-era.dev](https://researchpilot.k-era.dev)**

[![Live App](https://img.shields.io/badge/Live-researchpilot.k--era.dev-10b981?style=flat-square&logo=vercel&logoColor=white)](https://researchpilot.k-era.dev)
[![Paper](https://img.shields.io/badge/Paper-IEEE%20InCIT%202026-00629B?style=flat-square&logo=ieee&logoColor=white)](#-research-paper)
![Stack](https://img.shields.io/badge/Stack-React%20%2B%20FastAPI%20%2B%20LangGraph-3b82f6?style=flat-square)

An AI research assistant that reads your papers, answers questions **grounded in those papers with citations**, compares them, and finds **research gaps** — powered by a multi-agent **Retrieval-Augmented Generation (RAG)** pipeline.

> Based on the peer-reviewed paper *"Design and Evaluation of a Multi-Agent RAG-Based Research Assistant for Academic Literature Analysis"* (IEEE **InCIT 2026**).

👉 **Try it live at [researchpilot.k-era.dev](https://researchpilot.k-era.dev)** — sign up free and upload a PDF to see the agents in action.

---

## ✨ Features
- **Chat with your papers** — upload PDFs and ask questions; every answer is grounded in the retrieved passages and cites its sources.
- **Automatic summaries & comparison** — a summary of each paper and a side-by-side comparison table.
- **Research-gap finder** — a ranked list of under-studied topics with confidence levels.
- **Exportable literature-review report.**
- **Bring Your Own Key (BYOK)** — use the free hosted model, or plug in your own OpenAI / Groq / OpenRouter / Gemini key.

## 🧠 How it works
Five cooperating agents, orchestrated by **LangGraph**, each with one job:

| Agent | Role |
|---|---|
| Retrieval | finds the most relevant passages |
| Summarise | summarises each paper |
| Compare | builds the comparison table |
| Gap detection | finds under-studied areas |
| Report | writes the literature review |

Every agent is **grounded** — it uses only the retrieved passages and cites its sources, which is the main guard against hallucination.

## 🏗️ Architecture

```
React (Vercel)  ──HTTPS──▶  FastAPI + LangGraph (Render, Docker)
                                 ├── ChromaDB  — vector search (all-MiniLM-L6 embeddings)
                                 ├── PostgreSQL — users, projects, papers, results
                                 └── LLM — Groq (default) or user's own key (BYOK)
```

## 🛠️ Tech stack
**Frontend:** React · Vite · Tailwind CSS · Zustand
**Backend:** FastAPI · LangGraph · SQLAlchemy · JWT auth
**Data:** PostgreSQL · ChromaDB
**LLM:** OpenAI-compatible (Groq default) · Gemini · local Ollama (dev)
**Ops:** Docker · GitHub Actions (CI) · LangSmith (tracing) · Render · Vercel

## 📊 Evaluation highlights
From the pilot study (15 papers, 45-question benchmark, independent LLM judge):
- **Recall@5 = 0.80** — finds the right paper most of the time
- **Faithfulness = 0.88** — answers stay true to the sources
- **Multi-agent vs single-prompt: 0.60 vs 0.40** — the agent design adds measurable quality
- **RAG vs no-RAG: 0.60 vs 0.04** — retrieval is what makes it useful

---

## 🚀 Run locally

**Prerequisites:** Python 3.11+, Node 18+, PostgreSQL, and (optional) [Ollama](https://ollama.com) for a free local model.

**Backend**
```bash
cd backend
python -m venv venv && venv\Scripts\activate      # Windows
pip install -r requirements.txt
copy .env.example .env                            # then edit .env (DB, model)
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

**Frontend**
```bash
cd frontend
npm install
npm run dev                                       # http://localhost:5173
```

Local dev uses Ollama by default (`LLM_PROVIDER=ollama`, `OLLAMA_MODEL=llama3.2`).

## ☁️ Deploy
Live at **[researchpilot.k-era.dev](https://researchpilot.k-era.dev)**. See **[DEPLOYMENT.md](DEPLOYMENT.md)** — Vercel (frontend) + Render (Docker backend) + Postgres, with Groq as the free default model and optional LangSmith tracing.

---

## 📄 Research paper

This project is the working implementation of a **peer-reviewed, accepted** research paper:

> **Design and Evaluation of a Multi-Agent RAG-Based Research Assistant for Academic Literature Analysis**
> Kyaw Tun · College of Digital Innovation Technology, Rangsit University, Thailand
> *Accepted at the IEEE International Conference on Information Technology (InCIT) 2026 — publication forthcoming in IEEE Xplore.*

The paper presents the system's multi-agent RAG architecture — a LangGraph pipeline of
specialized agents (retrieve → summarize → compare → detect gaps → report) — and evaluates
its ability to accelerate literature review and surface research gaps. This repository is the
reference implementation of that work.

> 📌 The official DOI / IEEE Xplore link will be added here once the proceedings are published.

---

## 👤 Author
**Kyaw Tun** — College of Digital Innovation Technology, Rangsit University, Thailand.
