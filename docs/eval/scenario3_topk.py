"""Scenario 3 — Retrieval depth (top-k) ablation. Recall@k and MRR@k for several k.
Pure retrieval, no LLM. Answers: does retrieving more chunks find the right paper more often?
"""
import urllib.parse
from _common import get, load_benchmark, login, save

K_VALUES = [3, 5, 8, 10]


def search(token, pid, q, k):
    qs = urllib.parse.urlencode({"q": q, "project_id": pid, "k": k})
    return get(f"/search?{qs}", token)["results"]


def main():
    token = login()
    b = load_benchmark()
    pid = b["project_id"]
    qs = [q for q in b["questions"] if q.get("relevant_paper_ids")]
    rows = {}
    for k in K_VALUES:
        hits, rr = 0, []
        for it in qs:
            rel = set(it["relevant_paper_ids"])
            papers = [r.get("paper_id") for r in search(token, pid, it["q"], k)]
            hit = any(p in rel for p in papers)
            hits += hit
            first = next((i + 1 for i, p in enumerate(papers) if p in rel), 0)
            rr.append(1.0 / first if first else 0.0)
        rows[k] = {"recall": round(hits / len(qs), 3), "mrr": round(sum(rr) / len(qs), 3)}
        print(f"k={k:2}:  Recall@k={rows[k]['recall']}  MRR@k={rows[k]['mrr']}")
    save("scenario3_topk.json", {"n_questions": len(qs), "by_k": rows})


if __name__ == "__main__":
    main()
