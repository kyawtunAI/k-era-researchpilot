"""Corpus comparison, answer correctness: run the shared questions through the 14B model on
both the 10-paper and 15-paper corpora, and auto-grade with the answer keys. Because both sides
are graded identically, the keyword grader's leniency cancels out and the COMPARISON is fair.
"""
import json
from _common import load_benchmark, login, post, save
from autograde import is_correct

PID15 = 14
PID10 = 15


def main():
    token = login()
    post("/llm", token, {"provider": "ollama", "model": "qwen2.5:14b"})
    b = load_benchmark()
    shared = json.load(open("results/_corpus_shared.json"))
    qtexts = {q["q"] for q in shared["questions"]}
    qs = [q for q in b["questions"] if q["q"] in qtexts]   # with answer_key
    print(f"grading {len(qs)} shared questions on both corpora")

    def run(pid):
        c = 0
        for it in qs:
            r = post("/chat", token, {"project_id": pid, "message": it["q"]})
            c += is_correct(r.get("answer", ""), it.get("answer_key"))
        return round(c / len(qs), 3)

    c10 = run(PID10)
    c15 = run(PID15)
    out = {"n_questions": len(qs), "correctness_10papers": c10, "correctness_15papers": c15,
           "grading": "auto keyword (identical for both, so the comparison is fair)"}
    print(f"Correctness  10 papers: {c10}   15 papers: {c15}")
    save("corpus_chat.json", out)


if __name__ == "__main__":
    main()
