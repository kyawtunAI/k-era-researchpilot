"""Retrieval Agent — Recall@k and MRR (paper-level relevance)."""
import urllib.parse

from _common import get, load_benchmark, login, save

K_VALUES = [3, 5]


def search(token, project_id, q, k):
    qs = urllib.parse.urlencode({"q": q, "project_id": project_id, "k": k})
    return get(f"/search?{qs}", token)["results"]


def main():
    token = login()
    bench = load_benchmark()
    pid = bench["project_id"]
    questions = [q for q in bench["questions"] if q.get("relevant_paper_ids")]
    out = {"project_id": pid, "n_questions": len(questions), "by_k": {}}

    for k in K_VALUES:
        hits, rr = 0, []
        per_q = []
        for item in questions:
            rel = set(item["relevant_paper_ids"])
            results = search(token, pid, item["q"], k)
            ranked_papers = [r.get("paper_id") for r in results]
            hit = any(p in rel for p in ranked_papers)
            hits += 1 if hit else 0
            # rank of first relevant chunk (1-indexed); 0 -> not found
            first = next((i + 1 for i, p in enumerate(ranked_papers) if p in rel), 0)
            rr.append(1.0 / first if first else 0.0)
            per_q.append({"q": item["q"], "relevant": list(rel), "retrieved": ranked_papers,
                          "hit": hit, "first_rank": first})
        out["by_k"][str(k)] = {
            "recall_at_k": round(hits / len(questions), 3),
            "mrr": round(sum(rr) / len(questions), 3),
            "per_question": per_q,
        }
        print(f"k={k}:  Recall@{k}={out['by_k'][str(k)]['recall_at_k']}  MRR={out['by_k'][str(k)]['mrr']}")

    save("retrieval.json", out)


if __name__ == "__main__":
    main()
