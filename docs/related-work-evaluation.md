# Critical Evaluation of Related Work

An evaluation of the 10 related research papers — their **workflows**, **strengths**,
and **weaknesses** — followed by a comparison with my project (AI-Powered Research
Assistant using Multi-Agent RAG for Literature Review and Research Gap Identification).

> All 10 papers were read and verified. Reference-list fixes: Paper [7] link
> (arxiv 2502.18864) is actually "Towards an AI Co-scientist" (Google, 2025);
> Paper [9] "Agentic AutoSurvey" is arxiv 2509.18661.

---

## Evaluation criteria
Each paper is evaluated on the same points so the comparison is fair:
1. **Workflow** — how the system actually works, step by step.
2. **Grounding** — does it use real sources to avoid making things up?
3. **Multi-agent** — does it use several cooperating agents?
4. **Gap identification** — does it find research gaps?
5. **Output type** — what does it produce (answers, ideas, surveys)?
6. **Usability** — is it a real user-facing application?
7. **Weakness** — the main limitation.

---

## GROUP 1 — RAG Foundations

### [1] Lewis et al. (2020) — Retrieval-Augmented Generation
- **Workflow:** Question → a retriever (DPR) fetches relevant passages from a text
  index → a generator (BART) writes the answer using those passages.
- **Strengths:** Introduced the RAG idea; improves factual accuracy; strong results
  on open-domain QA (Natural Questions, TriviaQA).
- **Weaknesses:** Single question-answer only; one retrieval + one generation; no
  agents, no multi-step reasoning, no literature-review workflow.
- **Evaluation:** Foundational and highly effective for QA, but far too simple for a
  full research-assistant task. My project uses this idea as a building block.

---

## GROUP 2 — Scientific / Academic RAG

### [2] Lála et al. (2023) — PaperQA
- **Workflow:** An agent searches full-text scientific papers, gathers evidence
  chunks, and generates an answer **with citations**, iterating if needed.
- **Strengths:** Citation-grounded; reduces hallucination; good for scientific Q&A.
- **Weaknesses:** Focused only on answering questions; no cross-paper comparison
  tables, no gap detection, no report output.
- **Evaluation:** Strong for trustworthy scientific QA, but narrow. My project reuses
  its citation-grounding idea but adds comparison, gaps, and reports.

### [3] Aytar et al. (2024) — RAG for Academic Literature Navigation
- **Workflow:** Papers are embedded into a vector database; an AI uses retrieval to
  help the user search and explore data-science literature.
- **Strengths:** Helps navigate large paper collections; practical for discovery.
- **Weaknesses:** Mainly search/navigation; single-agent; no deep analysis, no gap
  finding.
- **Evaluation:** Evaluated with the RAGAS framework (mainly Context Relevance). Useful
  as a smart search layer, but stops at "finding" papers — it does not analyze or
  synthesize them like my project does.

---

## GROUP 3 — Multi-Agent Systems for Research

### [4] Rathod et al. (2025) — "Beyond Text Matching"
- **Workflow:** Six specialised agents (Paper Processing, Quality Assessment, Semantic
  Integrity, Fact Verification, Reference Recommendation, Interactive Guidance) assess a
  manuscript **before submission**. Uses an **agentic RAG** design (one agent builds a
  session knowledge base others consume), four-level semantic plagiarism detection,
  ex-ante novelty scoring, and real-time fact-checking via Tavily web search. Stack:
  Agno orchestration, GPT-4.1/5, text-embedding-3-large, Qdrant, Next.js frontend.
- **Strengths:** Comprehensive multi-dimensional **quality** assessment beyond text
  matching; real-time fact verification; has a working web application; parallel agents
  (~2–3 min per paper).
- **Weaknesses:** Goal is **paper quality / plagiarism / novelty checking**, not
  literature review or gap identification; **no formal quantitative evaluation yet**
  (planned as future work).
- **Evaluation:** Validates the multi-agent + agentic-RAG approach I use, but for a
  different goal (judging a paper's quality). Like my project, it is a working system
  whose formal evaluation is still to come.

### [5] Baek et al. (2024) — ResearchAgent
- **Workflow:** LLM agents read literature (and a knowledge graph), generate research
  ideas, then "reviewing agents" iteratively critique and refine the ideas.
- **Strengths:** Multi-agent reasoning; iterative refinement; produces novel ideas;
  closely related to gap → idea generation.
- **Weaknesses:** Output is *ideas*, not summaries, comparisons, or a review report;
  no end-user application.
- **Evaluation:** The closest to my "gap" thinking, but it jumps straight to idea
  generation and skips the structured literature review and usable interface.

### [6] Tang et al. (2024) — SciAgents
- **Workflow:** Multiple agents reason over an ontological knowledge graph to propose
  and explore scientific discoveries (e.g., materials science).
- **Strengths:** Sophisticated multi-agent + knowledge-graph reasoning; strong for
  automated discovery.
- **Weaknesses:** Domain-specific; complex; not a general literature-review helper;
  no gap-report or user app.
- **Evaluation:** Evaluated mainly through qualitative case studies + expert
  assessment. Powerful but specialised. My project is broader and simpler to use,
  aimed at everyday literature review for any field.

### [7] Towards an AI Co-scientist (Google, 2025) — arxiv 2502.18864
- **Workflow:** A multi-agent system that generates and refines scientific hypotheses
  through cooperating agents (generation, reflection, ranking, evolution) with tool use.
- **Strengths:** Strong multi-agent design; the most thorough evaluation of the set —
  automated Elo-style rating, expert scientist review, and real **wet-lab validation**
  (e.g., drug-repurposing candidates for leukemia confirmed in vitro).
- **Weaknesses:** Aimed at hypothesis/discovery in biomedicine, not literature review;
  very large/complex; not a lightweight user tool.
- **Evaluation:** The gold standard for validation (real experiments), but a different
  goal from mine. Supports my multi-agent design choice.

---

## GROUP 4 — Automated Survey / Report Generation

### [8] Liu et al. (2024) — AutoSurvey
- **Workflow:** Retrieve sources → build an outline → write sections **in parallel**
  → iteratively refine → assemble a full survey.
- **Strengths:** Produces complete surveys automatically; parallel writing is
  efficient; evaluated on citation quality (recall/precision ~82%/77%) and content
  quality (coverage/structure/relevance) via Multi-LLM-as-Judge, near human level.
- **Weaknesses:** Output is one survey document only; no interactive chat, no
  comparison view, no explicit gap detection.
- **Evaluation:** Very relevant to my Report agent, but it is a one-shot document
  generator, not an interactive, multi-feature assistant.

### [9] Agentic AutoSurvey (2025) — arxiv 2509.18661
- **Workflow:** Four agents (search, topic clustering, writing, quality evaluation)
  generate a survey; evaluated with a 12-dimension framework.
- **Strengths:** Multi-agent improves survey quality (scored 8.18/10 vs AutoSurvey's
  4.77/10), high citation coverage (often ≥80%).
- **Weaknesses:** Still survey-only output; not a full upload-analyze-chat product.
- **Evaluation:** Confirms multi-agent survey writing works, but remains narrower than
  my end-to-end system.

### [10] Shao et al. (2024) — STORM
- **Workflow:** Pre-writing stage asks questions from multiple perspectives using
  retrieval → builds an outline → writes a long grounded article (tested on FreshWiki).
- **Strengths:** Clever multi-perspective planning; grounded long-form writing;
  strong reported quality.
- **Weaknesses:** Produces an article; does not analyze each paper, compare them, or
  find gaps.
- **Evaluation:** Excellent report/outline technique that inspires my Report agent,
  but not a paper-analysis or gap-finding tool.

---

## Comparative Evaluation Table

| Paper | Grounding | Multi-agent | Gap ID | End-to-end review | Output | User app |
|-------|:---------:|:-----------:|:------:|:-----------------:|--------|:--------:|
| [1] RAG | Yes | No | No | No | Answers | No |
| [2] PaperQA | Yes | Partial | No | No | Answers | No |
| [3] Aytar | Yes | No | No | No | Search results | No |
| [4] Rathod | Yes | Yes | No | No | Quality checks | Yes |
| [5] ResearchAgent | Partial | Yes | Partial | No | Ideas | No |
| [6] SciAgents | Partial | Yes | No | No | Discoveries | No |
| [7] AI Co-scientist | Yes | Yes | No | No | Hypotheses | No |
| [8] AutoSurvey | Yes | Partial | No | Partial | Survey | No |
| [9] Agentic AutoSurvey | Yes | Yes | No | Partial | Survey | No |
| [10] STORM | Yes | No | No | Partial | Article | No |
| **MY PROJECT** | **Yes** | **Yes** | **Yes** | **Yes** | **Summaries + comparison + gaps + report + chat** | **Yes** |

---

## Evaluation of My Project vs the Related Work

**Where my project is stronger:**
1. **Only system that is end-to-end.** Others do one stage (retrieve, evaluate,
   generate ideas, or write a survey). Mine covers the whole workflow: upload →
   summarize → compare → find gaps → report → chat.
2. **Explicit research-gap identification** with confidence levels — a dedicated
   agent, which most related work does not focus on.
3. **A real, usable web application** (login, projects, PDF upload, live databases) —
   most related work is a research prototype or benchmark, not a product.
4. **Grounded and citation-aware**, like the best papers (PaperQA, STORM), so it
   avoids hallucination.
5. **Multi-agent orchestration** with parallel and sequential stages (LangGraph),
   combining ideas from the multi-agent papers into one pipeline.

**Where my project is currently weaker (honest evaluation):**
1. **Not yet quantitatively evaluated.** The related papers report benchmark results;
   my project still needs formal evaluation (retrieval accuracy, summary quality,
   user study). This is planned future work.
2. **AI pipeline still under development.** The data/plumbing layer is complete and
   working; the LLM agents are the next implementation step.
3. **Text-only ingestion.** Like most, it does not yet read figures/tables from PDFs.
4. **Single embedding + single LLM** rather than the specialised knowledge graphs used
   by SciAgents/ResearchAgent — simpler, but less domain-deep.

**Overall evaluation:**
The related work solves the problem **in pieces**. My project's contribution is to
**integrate these pieces** — grounded RAG, multi-agent reasoning, and report synthesis
— into a single usable tool, and to add the **missing capability of explicit research-
gap identification**. The main remaining task is formal evaluation, which will directly
compare my system's outputs against these baselines.

---

## The research gap (one sentence)
No existing system combines grounded literature review **and** automated research-gap
identification in a single, multi-agent, user-facing application — and closing that gap
is the contribution of my project.
