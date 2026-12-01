"""Research Chat (end-to-end) — collect answers + sources for grading.

Correctness / faithfulness are graded by an INDEPENDENT judge (a different, stronger
model than the app's local one) — done outside this script. This script gathers the raw
material and runs the objective abstain test.
"""
from _common import load_benchmark, login, post, save, use_local_model


def main():
    token = login()
    use_local_model(token)
    bench = load_benchmark()
    pid = bench["project_id"]

    # In-scope answers (for correctness + faithfulness grading)
    answered = []
    for item in bench["questions"]:
        r = post("/chat", token, {"project_id": pid, "message": item["q"]})
        answered.append({
            "q": item["q"],
            "expected": item.get("answer", ""),
            "answer": r.get("answer", ""),
            "n_sources": len(r.get("sources", [])),
            "source_paper_ids": [s.get("paper_id") for s in r.get("sources", [])],
        })
        print(f"  [in ] {item['q'][:60]}")

    # Abstain test — out-of-scope questions should NOT be answered confidently
    ABSTAIN_MARKERS = ["not", "no ", "cannot", "can't", "unable", "does not", "doesn't",
                       "not present", "not found", "no information", "not covered",
                       "not mention", "unrelated", "outside"]
    abstained = []
    for q in bench.get("out_of_scope", []):
        r = post("/chat", token, {"project_id": pid, "message": q})
        ans = (r.get("answer", "") or "").lower()
        did_abstain = any(m in ans for m in ABSTAIN_MARKERS)
        abstained.append({"q": q, "answer": r.get("answer", ""), "abstained": did_abstain})
        print(f"  [out] abstain={did_abstain}  {q[:50]}")

    abstain_rate = round(sum(a["abstained"] for a in abstained) / len(abstained), 3) if abstained else None
    out = {
        "in_scope": answered,
        "out_of_scope": abstained,
        "abstain_rate": abstain_rate,
        "note": "Grade in_scope answers for Correctness and Faithfulness with an independent judge; abstain_rate is a keyword heuristic — verify by hand.",
    }
    print(f"Abstain rate (auto heuristic): {abstain_rate}")
    save("chat.json", out)


if __name__ == "__main__":
    main()
