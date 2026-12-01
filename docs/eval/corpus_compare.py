"""Corpus-size comparison: 10 papers vs 15 papers, on the SAME questions.
Papers are matched across the two projects by filename, so the only difference is that the
15-paper corpus has 5 extra (distractor) papers. Shows whether a bigger corpus hurts retrieval.
"""
import json
import urllib.parse
from _common import get, load_benchmark, login, post

PID15 = 14   # 15-paper project
PID10 = 15   # 10-paper project


def papers(token, pid):
    return {p["filename"]: p["id"] for p in get(f"/papers?project_id={pid}", token)}


def search(token, pid, q, k):
    qs = urllib.parse.urlencode({"q": q, "project_id": pid, "k": k})
    return [r.get("paper_id") for r in get(f"/search?{qs}", token)["results"]]


def main():
    token = login()
    post("/llm", token, {"provider": "ollama", "model": "qwen2.5:14b"})
    b = load_benchmark()
    f15 = papers(token, PID15)          # filename -> old id
    f10 = papers(token, PID10)          # filename -> new id
    old2new = {f15[fn]: f10[fn] for fn in f10 if fn in f15}   # old id -> new id (10 shared)
    in10 = set(old2new)                 # old ids present in the 10-corpus

    # questions whose relevant papers are ALL in the 10-corpus (answerable in both)
    qs = [q for q in b["questions"] if q.get("relevant_paper_ids") and set(q["relevant_paper_ids"]) <= in10]
    print(f"shared answerable questions: {len(qs)}")

    def recall(pid, translate):
        hit = 0
        for it in qs:
            rel = {translate.get(p, p) for p in it["relevant_paper_ids"]}
            got = search(token, pid, it["q"], 5)
            hit += any(p in rel for p in got)
        return round(hit / len(qs), 3)

    r15 = recall(PID15, {})            # 15-corpus: relevant already old ids
    r10 = recall(PID10, old2new)       # 10-corpus: translate to new ids
    out = {"n_questions": len(qs), "recall@5_15papers": r15, "recall@5_10papers": r10}
    print(f"Recall@5  10 papers: {r10}   15 papers: {r15}")
    json.dump(out, open("results/corpus_retrieval.json", "w"), indent=2)
    # save the shared question list for the chat comparison
    json.dump({"old2new": old2new, "questions": qs}, open("results/_corpus_shared.json", "w"), indent=2)


if __name__ == "__main__":
    main()
