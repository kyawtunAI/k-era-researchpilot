# K-Era ResearchPilot — Deployment Guide

Stack: **Vercel** (frontend) · **Render** (backend, Docker) · **Render/Neon Postgres** ·
**Groq** (free default LLM) + **BYOK** · **GitHub Actions** (CI) · **LangSmith** (tracing).

The app runs in two modes from one codebase, flipped by env vars:

| | Local (your machine) | Cloud (deployed) |
|---|---|---|
| `LLM_PROVIDER` | `ollama` | `openai` (Groq) |
| `ENABLE_LOCAL_MODELS` | `true` | `false` (hides Ollama in UI) |
| Model | local `llama3.2` | Groq `openai/gpt-oss-20b`, or each user's BYOK key |

---

## 0. Get the free accounts/keys (5 min)
- [ ] **GitHub** — push the repo.
- [ ] **Groq** key → https://console.groq.com/keys (starts with `gsk_...`).
- [ ] **LangSmith** key → https://smith.langchain.com (starts with `lsv2_...`).
- [ ] **Render** account → https://render.com
- [ ] **Vercel** account → https://vercel.com

## 1. Push to GitHub
```bash
cd "Research Assistant AI Agent"
git init           # if not already a repo
git add .
git commit -m "Deployment setup: Docker, Groq default, CI, LangSmith"
git branch -M main
git remote add origin https://github.com/<you>/k-era-researchpilot.git
git push -u origin main
```
> Make sure `.env`, `venv/`, `chroma_db/`, and `node_modules/` are git-ignored (don't commit secrets).

## 2. Deploy the backend to Render (Docker)
1. Render → **New → Blueprint** → pick this repo. It reads `render.yaml` and creates:
   - `k-era-researchpilot-api` (Docker web service, built from `backend/Dockerfile`)
   - `k-era-researchpilot-db` (free PostgreSQL) — `DATABASE_URL` is wired automatically.
2. After it creates, open the service → **Environment** and set the `sync:false` secrets:
   - `OPENAI_API_KEY` = your Groq key (`gsk_...`)
   - `LANGSMITH_API_KEY` = your LangSmith key (`lsv2_...`)
   - `CORS_ORIGINS` = leave blank for now (fill in step 4)
3. Wait for the build → you'll get a URL like `https://k-era-researchpilot-api.onrender.com`.
4. Test it: open `https://k-era-researchpilot-api.onrender.com/health` → should return
   `{"status":"ok","postgres":"connected",...}`.

> Tables are created automatically on first boot.
> **Note:** the free plan sleeps after ~15 min idle — the first request then takes ~30 s.

## 3. Deploy the frontend to Vercel
1. Vercel → **Add New → Project** → pick this repo.
2. **Root Directory:** `frontend`. Framework preset: **Vite** (auto-detected).
3. **Environment Variables:** add
   - `VITE_API_URL` = `https://k-era-researchpilot-api.onrender.com`  (your Render URL)
4. Deploy → you get a URL like `https://k-era-researchpilot.vercel.app`.

## 4. Connect them (CORS)
1. Back in Render → `k-era-researchpilot-api` → Environment → set
   - `CORS_ORIGINS` = `https://k-era-researchpilot.vercel.app` (add your custom domain too, comma-separated).
2. Save → Render redeploys.
3. Open the Vercel URL → **Sign up** → upload a PDF → chat. 🎉

## 5. Custom domain (optional)
- Vercel → Project → **Domains** → add `yourdomain.com` → add the DNS records it shows.
- Render → Service → **Custom Domains** → add `api.yourdomain.com` → add the CNAME it shows.
- Update `VITE_API_URL` → `https://api.yourdomain.com` and `CORS_ORIGINS` → `https://yourdomain.com`.

## 6. CI/CD (GitHub Actions)
- `.github/workflows/ci.yml` runs on every push/PR: builds the backend deps + frontend.
- **CD is automatic:** Render and Vercel redeploy on each push to `main` (no extra setup).
- (Optional) To deploy only after CI passes, turn off Render auto-deploy and uncomment the
  `deploy` job in the workflow, adding a `RENDER_DEPLOY_HOOK` repo secret.

## 7. Monitoring
- **LangSmith** (agent tracing): with `LANGSMITH_TRACING=true` set on Render, every run of the
  LangGraph pipeline appears at https://smith.langchain.com under project `k-era-researchpilot` — you can
  see each agent step, timing, and inputs/outputs. Great for debugging and for your portfolio.
- **Uptime:** add the Render URL + `/health` to **UptimeRobot** (free) for down alerts.
- **Errors/logs:** Render dashboard → **Logs**. (Optional: add Sentry for error tracking.)

---

## The LLM model, explained
- **Default (no key):** visitors use **Groq** (`LLM_PROVIDER=openai`, server `OPENAI_API_KEY`).
  Free and fast — anyone can test the demo.
- **BYOK:** a logged-in user can paste their own key (OpenAI / Groq / OpenRouter / Gemini) in
  **Settings**; their requests then use their key. Nothing else changes.
- **Ollama/local** is hidden in the cloud (`ENABLE_LOCAL_MODELS=false`) and only used on your
  own machine for development.

## Local development (unchanged)
```bash
# backend
cd backend && uvicorn app.main:app --host 0.0.0.0 --port 8000
# frontend
cd frontend && npm run dev
```
Local uses `.env` (Ollama) for the backend and `.env.local` (127.0.0.1) for the frontend.
