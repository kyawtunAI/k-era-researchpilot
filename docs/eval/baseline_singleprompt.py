"""Reviewer-requested baseline (InCIT 2026, R1.1): a SINGLE-PROMPT RAG pipeline.

Same model (qwen2.5:14b) and the SAME retrieval (k=6 chunks from the same ChromaDB
collection, project 14) as the full multi-agent system -- but NO agent decomposition:
the retrieved excerpts are dropped into one generic prompt, with no per-paper summaries,
no metadata/opening-text block, and no specialised system prompt.

We run it on the exact 25 in-scope questions already answered by the full system
(docs/eval/results/chat.json), so the two are graded on identical questions.
Correctness is graded afterwards by the independent judge (Claude), by reading,
exactly like the rest of the evaluation.
"""
import json
import urllib.request
from pathlib import Path

import chromadb

HERE = Path(__file__).resolve().parent
CHROMA_PATH = str((HERE / ".." / ".." / "backend" / "chroma_db").resolve())
CHAT_JSON = HERE / "results" / "chat.json"
OUT = HERE / "results" / "baseline_singleprompt.json"
MODEL = "qwen2.5:14b"
PROJECT_ID = 14
K = 6
OLLAMA = "http://localhost:11434/api/generate"

client = chromadb.PersistentClient(path=CHROMA_PATH)
collection = client.get_or_create_collection(name="paper_chunks")


def retrieve(question):
    res = collection.query(query_texts=[question], n_results=K,
                           where={"project_id": PROJECT_ID})
    docs = res.get("documents", [[]])[0]
    metas = res.get("metadatas", [[]])[0]
    return [{"text": d, "paper_id": m.get("paper_id")} for d, m in zip(docs, metas)]


def ask_single_prompt(question, chunks):
    excerpts = "\n".join(f"[{i+1}] {c['text']}" for i, c in enumerate(chunks))
    prompt = ("Use the following excerpts from research papers to answer the question. "
              "If the answer is not in the excerpts, say you do not know.\n\n"
              f"Excerpts:\n{excerpts}\n\nQuestion: {question}\nAnswer:")
    body = json.dumps({"model": MODEL, "prompt": prompt, "stream": False}).encode()
    req = urllib.request.Request(OLLAMA, data=body, headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=900) as r:
        return json.loads(r.read().decode()).get("response", "").strip()


def main():
    chat = json.load(open(CHAT_JSON, encoding="utf-8"))
    items = chat["in_scope"]
    print(f"collection count: {collection.count()}  |  questions: {len(items)}")
    out = []
    for i, it in enumerate(items, 1):
        q = it["q"]
        chunks = retrieve(q)
        ans = ask_single_prompt(q, chunks)
        out.append({
            "q": q,
            "expected": it.get("expected", ""),
            "baseline_answer": ans,
            "fullsystem_answer": it.get("answer", ""),
            "baseline_source_paper_ids": [c["paper_id"] for c in chunks],
        })
        print(f"  [{i:>2}/{len(items)}] {q[:58]}")
    json.dump({"model": MODEL, "k": K, "mode": "single-prompt RAG (same retrieval, no agents)",
               "n_questions": len(out), "answers": out}, open(OUT, "w", encoding="utf-8"),
              indent=2, ensure_ascii=False)
    print(f"[saved] {OUT}")


if __name__ == "__main__":
    main()
