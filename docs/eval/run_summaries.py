"""Summarization Agent — ROUGE-L and BERTScore vs gold summaries."""
from _common import HERE, get, load_benchmark, login, post, save, use_local_model


def main():
    token = login()
    use_local_model(token)
    bench = load_benchmark()
    pid = bench["project_id"]
    gold_papers = [p for p in bench["papers"] if p.get("gold_summary")]
    if not gold_papers:
        print("No gold summaries in benchmark.json — nothing to score.")
        return

    # (re)generate summaries for the whole project, then read them back
    print("Running summarization agent (force=true)…")
    post(f"/projects/{pid}/summarize?force=true", token)
    rows = get(f"/summaries?project_id={pid}", token)
    by_id = {r["paper_id"]: r["summary_text"] for r in rows}

    cand, refs, names = [], [], []
    for p in gold_papers:
        gold = (HERE / p["gold_summary"]).read_text(encoding="utf-8").strip()
        pred = by_id.get(p["id"], "")
        if not pred:
            print(f"  ! no generated summary for paper {p['id']} ({p['filename']})")
            continue
        cand.append(pred); refs.append(gold); names.append(p["filename"])

    # ROUGE-L
    from rouge_score import rouge_scorer
    scorer = rouge_scorer.RougeScorer(["rougeL"], use_stemmer=True)
    rougeL = [scorer.score(r, c)["rougeL"].fmeasure for r, c in zip(refs, cand)]

    # BERTScore
    from bert_score import score as bertscore
    P, R, F1 = bertscore(cand, refs, lang="en", rescale_with_baseline=True)
    bert_f1 = [float(x) for x in F1]

    per = [{"paper": n, "rougeL": round(rl, 3), "bertscore_f1": round(bf, 3)}
           for n, rl, bf in zip(names, rougeL, bert_f1)]
    out = {
        "n": len(names),
        "rougeL_mean": round(sum(rougeL) / len(rougeL), 3),
        "bertscore_f1_mean": round(sum(bert_f1) / len(bert_f1), 3),
        "per_paper": per,
    }
    for row in per:
        print(f"  {row['paper'][:40]:40}  ROUGE-L={row['rougeL']}  BERTScore-F1={row['bertscore_f1']}")
    print(f"MEAN  ROUGE-L={out['rougeL_mean']}  BERTScore-F1={out['bertscore_f1_mean']}")
    save("summaries.json", out)


if __name__ == "__main__":
    main()
