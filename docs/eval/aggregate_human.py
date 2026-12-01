"""Aggregate the filled-in human-rating sheets into final numbers for the paper.

Run AFTER your raters/users have filled the CSVs in results/sheets/.
Computes means for gaps, report and summary ratings, and the standard SUS score.
Blank cells are ignored, so partially-filled sheets still work.
"""
import csv
import statistics as st
from pathlib import Path

SHEETS = Path(__file__).resolve().parent / "results" / "sheets"


def nums(row, keys):
    out = []
    for k in keys:
        v = (row.get(k) or "").strip()
        if v:
            try:
                out.append(float(v))
            except ValueError:
                pass
    return out


def read(name):
    p = SHEETS / name
    if not p.exists():
        return []
    with open(p, encoding="utf-8") as f:
        return list(csv.DictReader(f))


def mean(xs):
    return round(st.mean(xs), 2) if xs else None


def gaps():
    rows = read("gaps_ratings.csv")
    val, use = [], []
    for r in rows:
        val += nums(r, ["Validity_r1", "Validity_r2", "Validity_r3"])
        use += nums(r, ["Usefulness_r1", "Usefulness_r2", "Usefulness_r3"])
    return {"n_gaps": len(rows), "validity_mean": mean(val), "usefulness_mean": mean(use)}


def summaries():
    rows = read("summary_ratings.csv")
    cov, faith = [], []
    for r in rows:
        cov += nums(r, ["Coverage_r1", "Coverage_r2", "Coverage_r3"])
        faith += nums(r, ["Faithfulness_r1", "Faithfulness_r2", "Faithfulness_r3"])
    return {"n_summaries": len(rows), "coverage_mean": mean(cov), "faithfulness_mean": mean(faith)}


def report():
    rows = read("report_ratings.csv")
    cov = [float(r["Coverage(1-5)"]) for r in rows if (r.get("Coverage(1-5)") or "").strip()]
    coh = [float(r["Coherence(1-5)"]) for r in rows if (r.get("Coherence(1-5)") or "").strip()]
    cit = [float(r["CitationAccuracy(1-5)"]) for r in rows if (r.get("CitationAccuracy(1-5)") or "").strip()]
    return {"coverage_mean": mean(cov), "coherence_mean": mean(coh), "citation_accuracy_mean": mean(cit)}


def sus():
    """Standard SUS: odd items score (val-1), even items score (5-val); sum x 2.5 per user."""
    rows = read("sus_questionnaire.csv")
    if not rows:
        return {"sus_score": None, "n_users": 0}
    users = [c for c in rows[0].keys() if c.startswith("user_")]
    scores = []
    for u in users:
        contrib, filled = 0, 0
        for r in rows:
            v = (r.get(u) or "").strip()
            if not v:
                continue
            item = int(r["item_no"]); val = float(v); filled += 1
            contrib += (val - 1) if item % 2 == 1 else (5 - val)
        if filled == 10:
            scores.append(contrib * 2.5)
    return {"sus_score": mean(scores), "n_users": len(scores), "per_user": [round(s, 1) for s in scores]}


def usability():
    rows = read("usability_tasks.csv")
    t = [float(r["task_completion_time_min"]) for r in rows if (r.get("task_completion_time_min") or "").strip()]
    s = [float(r["satisfaction(1-5)"]) for r in rows if (r.get("satisfaction(1-5)") or "").strip()]
    return {"mean_task_time_min": mean(t), "mean_satisfaction": mean(s), "n_users": len(t)}


if __name__ == "__main__":
    result = {
        "gaps": gaps(),
        "summaries_human": summaries(),
        "report": report(),
        "sus": sus(),
        "usability": usability(),
    }
    import json
    print(json.dumps(result, indent=2))
    out = SHEETS.parent / "human_eval.json"
    json.dump(result, open(out, "w"), indent=2)
    print(f"\n[saved] {out}")
