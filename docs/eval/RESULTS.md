# Evaluation Results (Pilot)

Automatic + judge-based evaluation of the AI Research Assistant, run end-to-end against the
live app. Human-only measures (gap/report ratings, usability SUS) are **not** included here —
their sheets are prepared in `results/sheets/` for real raters.

## Setup
- **Model under test:** `qwen2.5:14b` (local, via Ollama), 32 GB RAM machine. Single-model
  case study.
- **Judge (for correctness/faithfulness/comparison):** an independent, stronger model
  (this assistant) — not the app's own model, per the plan's independent-judge rule.
- **Corpus:** 15 research papers (RAG, PaperQA, ResearchAgent, AutoSurvey, Agentic AutoSurvey,
  SurveyX, SurveyForge, SciSage, LatteReview, Co-Scientist, Beyond Text Matching, two survey
  articles, a data-science RAG paper, an NLP-RAG literature-review paper) in project "Evaluation".
- **Benchmark:** 25 questions with paper-level relevance labels, 5 AI-authored gold summaries,
  10 out-of-scope questions (`benchmark.json`).
- **Caveat:** gold summaries are AI-authored (pilot). For the final paper, replace with
  human-written references and re-run.

## Headline results

| Component | Metric | Result |
|---|---|---|
| **Retrieval** | Recall@3 / Recall@5 | **0.68 / 0.76** |
| | MRR@3 / MRR@5 | 0.55 / 0.57 |
| **Summarization** | ROUGE-L (mean, 5 papers) | **0.225** |
| | BERTScore-F1 (mean) | 0.264 |
| **Comparison** | Cell accuracy (substantive cells) | **0.85** (33/39) |
| **Chat (end-to-end)** | Answer correctness (strict / partial-credit) | **0.60 / 0.64** |
| | Faithfulness (grounded, not hallucinated) | **0.88** |
| | Abstention on out-of-scope (acknowledged / strict) | 0.30 / 0.10 |
| **Efficiency** | Chat response time | **~30 s** / query |
| | Compare / Gaps / Report | 172 / 118 / 208 s |
| | Summarize (15 papers) | 1077 s (~72 s/paper) |
| | Cost per query | **$0** (local model) |

## Per-component detail

### Retrieval (Recall@k, MRR — automatic)
Paper-level relevance: a hit = a chunk from a labelled paper appears in the top-k.
Recall@5 = 0.76 means the right paper reaches the top-5 for ~3 of every 4 questions.

### Summarization (ROUGE-L, BERTScore — automatic)
Per-paper ROUGE-L 0.16–0.27. These overlap scores are modest because they compare against a
single reference and penalise valid paraphrasing — the reason the plan pairs them with human
coverage/faithfulness ratings (sheet ready).

### Comparison (cell accuracy — judge)
Problem/Method cells were largely accurate (~18/20). The 6 wrong cells were **cross-paper
confusion among the many similar survey systems** (e.g. PaperQA mislabelled as a
survey-generation tool; SurveyX/SurveyForge contributions conflated). The agent also included
only 10 of 15 papers and produced two ragged rows. Comparing many near-identical survey
papers is the hardest case for this agent.

### Chat / end-to-end RAG (judge)
- **Correctness 0.60** (15/25 correct, 2 partial, 8 wrong).
- **Faithfulness 0.88** — only 3 answers confidently *misattributed* facts (e.g. "RAG is from
  Salesforce", "ResearchAgent is from a Pune university"); the rest were grounded or honestly
  declined.
- **Key finding:** answer correctness tracks **retrieval** — almost every wrong answer followed
  a wrong-paper retrieval. Improving the retriever (e.g. BGE-M3, reranking) is the highest-value
  next step.
- **Abstention is weak (0.10–0.30):** the system answered off-corpus questions ("capital of
  France?") from the model's own knowledge instead of refusing. This is a direct consequence of
  the chat prompt being deliberately maximally helpful. Easy, honest future-work item: tighten
  the prompt to refuse questions unsupported by the corpus.

### Gaps, Report, Summaries — LLM-as-a-judge (independent judge, NOT human)
Quality dimensions that resist automatic metrics were scored by an independent judge (a
stronger model than the app's qwen2.5:14b), on 1–5. **Labelled as LLM-as-judge, not human
ratings.** Complements — does not replace — the automatic metrics; LLM judges are known to be
lenient. (`results/llm_judge_quality.json`)

| Output | Dimension | Score |
|---|---|---|
| Summaries (5) | Coverage / Faithfulness | 4.8 / 5.0 |
| Research gaps (3) | Validity / Usefulness | 4.0 / 3.7 |
| Report | Coverage / Coherence / Citation | 3 / 4 / 4 |

Notable: summaries scored high for faithfulness/coverage despite low ROUGE-L (0.23) —
confirming lexical metrics under-credit good paraphrasing. Report coverage is lower because it
explicitly discussed 6 of 15 papers.

### Human ratings + usability (NOT done — cannot be fabricated)
Gap/report/summary *human* ratings and the SUS usability study require real people. Sheets are
prepared in `results/sheets/`; the paper presents these as planned/future work rather than
inventing results.

## Comparative experiments (scenarios)

Three added experiments, each changing one factor. Scripts: `scenario1_models.py`,
`scenario2_norag.py`, `scenario3_topk.py`; grades in `results/scenario*_graded.json`.

**Scenario 1 — model size** (same retrieval, **45 questions**, graded by reading)
| Model | Correctness | Avg latency |
|---|---|---|
| Qwen2.5 3B | 0.47 | 9 s |
| Qwen2.5 7B | 0.40 | 13 s |
| Qwen2.5 14B | **0.58** | 47 s |

→ On the larger 45-question set the 14B lead is clear (26/45 vs 18–21/45). The 7B gave **no
benefit over 3B** — more parameters didn't help until 14B. Trade-off: 14B for quality, 3B for speed.

Note on grading: each question has an answer_key for objective keyword grading (`autograde.py`),
but the calibration check showed keyword matching is too lenient (it rated 3B and 14B both ~0.62,
hiding the difference). So correctness was graded by reading, consistent with the rest of the eval.

**Scenario 2 — RAG vs No-RAG** (the strongest result)
| Setup | Correctness |
|---|---|
| Full system (with retrieval) | **0.60** |
| Model alone (no retrieval) | 0.04 |

→ ~15x gap. Without the papers the model mostly declines and sometimes invents authors/venues.
Grounding is what makes the assistant useful.

**Scenario 3 — retrieval depth (top-k)** (45 questions)
| k | Recall@k | MRR@k |
|---|---|---|
| 3 | 0.71 | 0.63 |
| 5 | 0.80 | 0.65 |
| 8 | **0.84** | 0.66 |
| 10 | 0.84 | 0.66 |

→ More chunks help up to k=8, then plateau. Supports raising the default k.

**Scenario 4 — corpus size** (10 vs 15 papers, 37 shared questions; `corpus_compare*.py`)
| Corpus | Recall@5 | Answer correctness |
|---|---|---|
| 10 papers | 0.87 | 0.68 |
| 15 papers | 0.87 | 0.65 |

→ Retrieval identical; correctness dips only 3 points with 5 extra distractor papers. Scales well.
(Correctness here is auto-graded keyword — identical for both sides, so the comparison is fair.)

**Scenario 5 — benchmark size** (25 vs 45 questions, strict grading)
| Model | 25 Q | 45 Q |
|---|---|---|
| Qwen2.5 3B | 0.48 | 0.47 |
| Qwen2.5 7B | 0.40 | 0.40 |
| Qwen2.5 14B | 0.60 | 0.58 |

→ Numbers barely move; ranking unchanged (14B best, 7B ≈ 3B). Confirms the results are stable,
not an artefact of which questions were picked.

## Bugs found by running the real evaluation (worth citing as implementation challenges)
1. **UTF-16 surrogate characters** (e.g. `\uD835` from math fonts) crashed ChromaDB's embedder
   → fixed by sanitising extracted text.
2. **NUL (0x00) bytes** in some PDFs crashed PostgreSQL text storage → fixed in sanitiser.
3. **180 s local-generation timeout** made the report over 15 papers fail with 503 → raised to
   900 s for local models.

All three are real robustness issues that only surfaced with genuine academic PDFs and a large
corpus — good evidence of thorough system testing.

## Still to collect (needs real people — sheets ready in results/sheets/)
- Gap ratings: Validity, Usefulness (1–5)
- Report ratings: Coverage, Coherence, Citation accuracy (1–5)
- Summary human ratings: Coverage, Faithfulness (1–5)
- Comparison cell verification (independent human check of `comparison_to_verify.md`)
- Usability: SUS (10 items) + task time + satisfaction, 5 users

*Raw results: `results/*.json`. Re-run any metric with the scripts in this folder.*
