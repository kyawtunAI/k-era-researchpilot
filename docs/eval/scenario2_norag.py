"""Scenario 2 — RAG vs No-RAG. Ask the 25 benchmark questions to the model ALONE
(no retrieval, no papers), so we can compare against the full-RAG chat results.
Shows how much the papers (grounding) actually help, and how the model behaves without them.
"""
import json
import urllib.request
from _common import MODEL, load_benchmark, save

OLLAMA = "http://localhost:11434/api/generate"


def ask_model(question):
    body = json.dumps({
        "model": MODEL,
        "prompt": ("You are a research assistant. Answer the question as accurately as you can. "
                   "If you are not sure, say so.\n\nQuestion: " + question + "\n\nAnswer:"),
        "stream": False,
    }).encode()
    req = urllib.request.Request(OLLAMA, data=body, headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=900) as r:
        return json.loads(r.read().decode()).get("response", "").strip()


def main():
    b = load_benchmark()
    out = []
    for it in b["questions"]:
        ans = ask_model(it["q"])
        out.append({"q": it["q"], "expected": it.get("answer", ""), "answer": ans})
        print(f"  {it['q'][:60]}")
    save("scenario2_norag.json", {"model": MODEL, "mode": "no-retrieval (model alone)", "answers": out,
                                  "note": "Grade correctness by independent judge; compare with full-RAG chat_graded.json."})


if __name__ == "__main__":
    main()
