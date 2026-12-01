# Evaluation Methods & My Evaluation Plan

Two parts:
- **Part A** — how the related research papers evaluate their work (what methods/metrics they use).
- **Part B** — how I will evaluate my project, based on those methods.

> The details below were verified by reading each paper (all 10 confirmed).
>
> Reference-list corrections found while reading:
> - Paper [7] link (arxiv 2502.18864) is actually "Towards an AI Co-scientist"
>   (Google, 2025) — fix the title in your reference list.
> - Paper [9] "Agentic AutoSurvey" is arxiv 2509.18661 (the old link was wrong).

---

# PART A — How the Related Papers Evaluate Their Work

## The common evaluation methods in this field
Most of these papers use one or more of these six methods:

1. **Benchmark datasets + automatic metrics** — run the system on a standard dataset
   and measure a score (accuracy, Exact Match, F1).
2. **Text-quality metrics** — compare generated text to a reference using ROUGE,
   BLEU, or BERTScore (how similar the wording/meaning is).
3. **Retrieval metrics** — measure how good the search step is: Recall@k,
   Precision@k, MRR, nDCG (did it find the right passages?).
4. **Faithfulness / citation metrics** — check the answer is supported by real
   sources: citation precision/recall, hallucination rate.
5. **LLM-as-a-judge** — use a strong LLM (e.g., GPT-4) to score outputs on quality.
6. **Human / expert evaluation** — people rate outputs on a scale (e.g., 1–5) for
   things like accuracy, coverage, coherence, usefulness.

## What each paper actually uses (verified)
- **[1] RAG (Lewis, 2020):** Open-domain QA on **Natural Questions, TriviaQA,
  WebQuestions, CuratedTrec** measured by **Exact Match**; fact verification on
  **FEVER** measured by **label accuracy**; open-ended generation (MSMARCO, Jeopardy
  question generation) judged for **factuality, specificity and diversity**. → mainly
  automatic metrics against benchmarks + a human factuality check.

- **[2] PaperQA (2023):** Accuracy on existing science QA benchmarks (**PubMedQA,
  MedQA-USMLE, BioASQ**) **plus their own new benchmark LitQA** (50 questions that
  need full-text retrieval, not just the abstract); reports it **matches human expert
  researchers** on LitQA and also tracks **citation accuracy and cost**.

- **[3] Aytar (2024):** Evaluated with the **RAGAS framework** (an automatic RAG-
  evaluation tool). Main reported metric = **Context Relevance** (plus RAGAS measures
  like faithfulness / answer relevance), showing reduced information overload. No
  standard QA benchmark.

- **[4] Rathod et al. (2025) — "Beyond Text Matching":** This is a **proof-of-concept
  implementation paper — it does NOT report a formal quantitative evaluation of its own
  system.** The system is shown as a working pipeline (ingests PDF manuscripts, builds
  session-based RAG, computes quality and semantic-risk scores, gives interactive
  guidance). **Planned evaluation (stated as future work):** user studies with graduate
  students and faculty comparing **pre/post-submission quality**, and **inter-rater
  reliability against human expert assessments**. It uses built-in **confidence scoring**
  (from source quality, source count, semantic similarity) for interpretability. Note:
  the "86.6% accuracy" it mentions is quoted from a **cited survey**, not its own result.
  (This paper is in the same position as my project — a working system whose formal
  evaluation is future work.)

- **[5] ResearchAgent (2024):** **Both human evaluation and model-based (LLM)
  evaluation**, where the LLM judges use criteria **elicited from real human
  preferences**. Generated ideas are rated on **novelty, clarity, and validity**,
  across multiple scientific disciplines.

- **[6] SciAgents (2024):** Mainly **qualitative case studies** (materials science),
  using multi-agent reasoning over an **ontological knowledge graph**, with
  **expert/qualitative assessment** of the generated hypotheses rather than a
  numeric benchmark.

- **[7] "Towards an AI Co-scientist" (Google, 2025):** **Automated evaluation** (an
  Elo-style auto-rating showing hypothesis quality improves with more compute),
  **expert scientist evaluation**, and **real-world wet-lab validation** in three
  biomedical areas (e.g., drug-repurposing candidates for leukemia confirmed **in
  vitro**). Strongest, most real-world evaluation of the set.

- **[8] AutoSurvey (2024):** Two metric groups via a **Multi-LLM-as-Judge** method:
  **Citation Quality** (recall / precision — e.g., 82.25% / 77.41%, close to human
  86.33% / 77.78%) and **Content Quality** = Coverage, Structure, Relevance (rated
  ~4.73 / 4.33 / 4.86 out of 5, near human). Compared against **naive RAG** and
  **human-written surveys**; also reports speed.

- **[9] Agentic AutoSurvey (2025, arxiv 2509.18661):** Uses a **12-dimension
  evaluation framework** (organization, synthesis, critical analysis, etc.). Scored
  **8.18/10 vs AutoSurvey's 4.77/10** on six LLM research topics (COLM 2024
  categories), with **citation coverage often ≥80%**.

- **[10] STORM (2024):** Dataset = **FreshWiki** (recent Wikipedia articles).
  Uses **automatic outline evaluation** for the planning stage and **human expert
  evaluation** by experienced Wikipedia editors, who rated **organization (+25%)**
  and **coverage/breadth (+10%)** vs an outline-driven RAG baseline; plus qualitative
  analysis of failure modes.

## Summary pattern (what to copy for your project)
- **Retrieval** → automatic metrics (Recall@k, MRR) or a RAG-evaluation tool (RAGAS).
- **Generated text** (answers/summaries/surveys) → **automatic metrics** (Exact Match,
  citation recall/precision) **plus** **human or LLM-as-judge ratings** on coverage,
  structure, relevance, novelty, validity.
- **Trustworthiness** → **citation accuracy / faithfulness**.
- **Almost every paper combines automatic metrics + human (or LLM-as-judge)
  evaluation, and compares against a baseline or human-written reference.** A few add
  real-world validation.

---

# PART B — My Evaluation Plan

I will evaluate my project **component by component** (each agent), then the **whole
system**. This matches how the papers above do it.

## Step 0 — Build a small evaluation dataset
- Pick ~15–20 research papers (e.g., my 10 references + a few more).
- Write ~30 test questions whose answers I know are in those papers.
- Write short "gold" (correct) summaries and a list of known gaps for a few papers.
- (This is my ground truth to compare against.)

## 1. Retrieval Agent (the search step)
- **Method:** For each test question, check if the correct chunks are returned.
- **Metrics:** Recall@k, Precision@k, MRR (Mean Reciprocal Rank).
- **Why:** Same as RAG/PaperQA — proves the system finds the right evidence.

## 2. Summarization Agent
- **Method:** Compare AI summaries to my "gold" summaries + have 2–3 people rate them.
- **Metrics:** ROUGE / BERTScore (automatic) + human ratings (1–5) for accuracy and
  coverage + faithfulness (% of summary claims supported by the paper).
- **Why:** Same approach as STORM and AutoSurvey.

## 3. Comparison Agent
- **Method:** Check the comparison table values (method, dataset, accuracy) against the
  real values in the papers.
- **Metric:** Accuracy (how many cells are correct).

## 4. Gap Detection Agent
- **Method:** Show detected gaps to a few experts/peers; they rate each gap.
- **Metrics:** Human ratings (1–5) for validity, novelty, usefulness; optionally check
  if my gaps match gaps mentioned in real survey papers.
- **Why:** Same as ResearchAgent (idea quality rated by humans + LLM).

## 5. Report Agent
- **Method:** Compare the generated literature review to a human-written one; human +
  LLM-as-judge rating.
- **Metrics:** Coverage, coherence, citation accuracy (1–5 each); win-rate vs a
  baseline report.
- **Why:** Same as AutoSurvey and STORM.

## 6. Research Chat (end-to-end RAG)
- **Method:** Ask the test questions; check the answers.
- **Metrics:** Answer correctness (%), faithfulness (% of claims grounded in sources),
  and an "abstain test" (does it correctly say "not in the papers" for out-of-scope
  questions?).
- **Why:** Same as PaperQA (accuracy + citation grounding).

## 7. Whole System — Usability & Efficiency
- **Usability (user study):** 5–10 users do a task with my tool vs doing it manually.
  Measure time saved and give them the **SUS questionnaire** (System Usability Scale)
  and a satisfaction score (1–5).
- **Efficiency:** Average response time per query; cost per query (API tokens).

## How to present the results
- A table per component: metric name, my score, baseline score.
- Charts (bar charts) comparing my system vs baseline.
- A short discussion of strengths and weaknesses found.

---

## Short metric glossary
- **Recall@k:** of the correct chunks, how many appear in the top k results.
- **MRR:** how high the first correct result is ranked (higher = better).
- **ROUGE / BERTScore:** how similar generated text is to a reference (wording/meaning).
- **Faithfulness:** the % of statements that are actually supported by the sources.
- **LLM-as-judge:** using a strong LLM to score outputs like a human rater.
- **SUS:** a standard 10-question usability survey giving a 0–100 usability score.

---

## One-paragraph version (for the paper)
"Following common practice in the literature (e.g., RAG, PaperQA, AutoSurvey, STORM),
the system is evaluated per component and end-to-end. Retrieval is measured with
Recall@k and MRR; generated summaries and reports with ROUGE/BERTScore plus human and
LLM-as-judge ratings for coverage, coherence, and faithfulness; comparison accuracy
against ground-truth values; detected research gaps by expert ratings of validity,
novelty, and usefulness; and overall usability through a user study using the System
Usability Scale (SUS) and task-time comparison against a manual baseline."
