# Evaluation harness

Runs the **automatic + judge-based** parts of `docs/testing-plan.md` against the live app,
using the local model `qwen2.5:14b`. Human-only parts (gap/report ratings, SUS usability) are
NOT run here — their sheets are generated for real people to fill.

## Files
- `benchmark.json` — the dataset: questions, per-question relevant paper(s), out-of-scope
  questions, and which papers have gold summaries. **Generated after papers are uploaded.**
- `gold_summaries/` — reference summaries (one .txt per paper).
- `run_retrieval.py` — Recall@k, MRR over the retrieval endpoint.
- `run_summaries.py` — ROUGE-L + BERTScore vs gold summaries.
- `run_chat.py` — collects chat answers + sources for correctness/faithfulness/abstain grading.
- `run_efficiency.py` — response time per agent; cost = $0 (local).
- `make_rating_sheets.py` — generates CSV sheets of outputs for human raters (gaps, report) + SUS.
- `results/` — all outputs land here (JSON + CSV) to drop into the paper.

## How to run (after papers uploaded + benchmark.json filled)
```
cd backend
venv\Scripts\activate
set EVAL_EMAIL=kyaw@research.ai
set EVAL_PASSWORD=admin123
set EVAL_PROJECT=<project_id>
python ../docs/eval/run_retrieval.py
python ../docs/eval/run_summaries.py
python ../docs/eval/run_chat.py
python ../docs/eval/run_efficiency.py
python ../docs/eval/make_rating_sheets.py
```

All scripts read the API at http://localhost:8000 and the model must be set to `qwen2.5:14b`
in the app (or via the config the scripts set).
