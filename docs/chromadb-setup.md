# ChromaDB Setup — Detailed Guide (Windows 11)

ChromaDB is the **vector database** for your project. It stores the text of your
papers as *embeddings* (number vectors) so the system can find chunks by *meaning*,
not just keywords. This is the "Retrieval" part of RAG that powers the Chat page.

Unlike PostgreSQL, ChromaDB is **just a Python library** — no separate server to
install. You only need Python.

---

## Step 1 — Make sure Python is installed
Open **PowerShell** and run:
```powershell
python --version
```
- If you see `Python 3.10` or higher → good, continue.
- If you get an error → install Python from https://www.python.org/downloads/
  **Important:** during install, tick **"Add Python to PATH"**. Then reopen PowerShell.

---

## Step 2 — Create a project folder + virtual environment (recommended)
A virtual environment keeps your project's packages separate and clean.
```powershell
cd "C:\Users\kyawt\Desktop\Research Assistant AI Agent\backend"
python -m venv venv
venv\Scripts\activate
```
After activating you'll see `(venv)` at the start of your prompt. That means
packages install into this project only.

> If `activate` is blocked by a security policy, run this once, then retry:
> ```powershell
> Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
> ```

---

## Step 3 — Install ChromaDB
```powershell
pip install chromadb
```
This downloads ChromaDB and its dependencies (takes a minute or two).
Verify it installed:
```powershell
python -c "import chromadb; print(chromadb.__version__)"
```
A version number = success.

---

## Step 4 — Run the demo script
The script is already in your project: `backend/chroma_demo.py`.
```powershell
python chroma_demo.py
```
Expected output:
```
=======================================================
Total chunks stored in ChromaDB: 5
=======================================================

Question: How do transformer models work?

Top matching chunks (most relevant paper text):
  - (paper 3, page 1) Transformers use self-attention and outperform RNNs...
  - (paper 3, page 9) BioBERT is a transformer pre-trained on biomedical text...

Done. The ./chroma_db folder now holds your vector database.
```
**Screenshot this terminal output** — it's your proof that the vector store and
semantic search work.

It also creates a `chroma_db/` folder = the database saved on disk.

---

## Step 5 — What just happened (explain this in your slides)
1. `PersistentClient(path="./chroma_db")` → opened a local database on your machine.
2. `get_or_create_collection("paper_chunks")` → made a "table" for vectors.
3. `collection.add(...)` → stored 5 paper chunks; Chroma turned each into an
   embedding automatically.
4. `collection.query(...)` → searched by **meaning**: asking "how do transformers
   work?" returned the transformer/BioBERT chunks even though the wording differs.
   That semantic match is exactly what the **Retrieval agent** does.

---

## How this connects to the rest of the system
- Each chunk's `metadata` has `paper_id` and `project_id` → links back to the
  **papers** table in PostgreSQL.
- In the full app: user uploads a PDF → text is split into chunks → embedded with
  **BGE-M3** → stored here → the Chat page retrieves the best chunks → Gemini
  answers using them.

| Store | Holds | Used for |
|-------|-------|----------|
| PostgreSQL | projects, papers, summaries, gaps, reports | structured queries by id |
| ChromaDB | paper text chunks + embeddings | semantic search (RAG) |

---

## Optional — using real BGE-M3 embeddings (for later, not required now)
The demo uses Chroma's built-in default embedder (fine for a demo). When you build
the real backend, you'll swap in **BGE-M3** for better quality:
```python
from chromadb.utils import embedding_functions
bge = embedding_functions.SentenceTransformerEmbeddingFunction(
    model_name="BAAI/bge-m3"
)
collection = client.get_or_create_collection(
    name="paper_chunks", embedding_function=bge
)
```
(This downloads the BGE-M3 model the first time — a few GB — so save it for the
implementation phase.)

---

## Quick troubleshooting
| Problem | Fix |
|---------|-----|
| `python` not recognized | Reinstall Python with "Add to PATH" ticked |
| `pip` not recognized | Use `python -m pip install chromadb` |
| `activate` blocked | Run the `Set-ExecutionPolicy` command in Step 2 |
| Want to reset the DB | Delete the `chroma_db/` folder and re-run the script |
