# Literature Review — Simple Explanation

A simple explanation of the 10 research papers: what method they use, what data
they use, and how my project is different and better.

> All 10 papers were read and verified. Reference-list fixes: Paper 7 (link
> arxiv 2502.18864) is actually "Towards an AI Co-scientist" (Google, 2025);
> Paper 9 "Agentic AutoSurvey" is arxiv 2509.18661.

---

## What is a literature review?
It means looking at what other researchers already did, so I can show:
- what they did,
- what is still missing, and
- how my project is better.

The 10 papers can be put into 4 groups.

---

## Group 1 — The base idea of RAG

### Paper 1 — Lewis et al. (2020), "Retrieval-Augmented Generation"
**Link:** https://arxiv.org/abs/2005.11401
- **Method:** It first searches for useful text, then the AI writes an answer using that text. This is called RAG.
- **Data:** Question-answering datasets like Natural Questions and TriviaQA.
- **Why it matters:** This is the original RAG paper. My whole project is built on this idea.
- **Difference from mine:** It only answers one question at a time. It has no agents and does not do a full literature review.

---

## Group 2 — RAG for science papers

### Paper 2 — Lála et al. (2023), "PaperQA"
**Link:** https://arxiv.org/abs/2312.07559
- **Method:** An AI agent that reads full science papers and answers questions with citations.
- **Data:** Science QA benchmarks (PubMedQA, MedQA-USMLE, BioASQ) + their own LitQA.
- **Why it matters:** Shows how to answer using real papers and give citations.
- **Difference from mine:** It only answers questions. It does not compare papers, find gaps, or write reports.

### Paper 3 — Aytar et al. (2024), "RAG for Academic Literature Navigation"
**Link:** https://arxiv.org/abs/2412.15404
- **Method:** Uses embeddings + a vector database + an AI to help search and explore data-science papers.
- **Data:** Data-science papers; evaluated using the RAGAS tool (Context Relevance).
- **Why it matters:** Helps researchers find papers in a big collection.
- **Difference from mine:** It is mainly for searching. It does not analyze papers with many agents or find research gaps.

---

## Group 3 — Many AI agents working together

### Paper 4 — Rathod et al. (2025), "Beyond Text Matching"
**Link:** https://ieeexplore.ieee.org/document/11378097
- **Method:** Six AI agents check a paper's **quality before submission** — semantic
  plagiarism, novelty score, fact-checking (web search), paper recommendations, and
  interactive guidance. Uses agentic RAG (one agent builds knowledge others use).
- **Data:** PDF manuscripts (working proof-of-concept; no formal test done yet).
- **Why it matters:** Shows multi-agent LLMs for research quality assessment; has a
  working web app, like mine.
- **Difference from mine:** It checks paper **quality / plagiarism** before submission.
  Mine does **literature review and finds research gaps** — a different goal.

### Paper 5 — Baek et al. (2024), "ResearchAgent"
**Link:** https://arxiv.org/abs/2404.07738
- **Method:** AI agents read papers and keep generating new research ideas, then other agents improve those ideas.
- **Data:** Science papers from many fields; ideas rated by humans + LLM judges.
- **Why it matters:** Generates new research ideas automatically.
- **Difference from mine:** It creates ideas. It does not make summaries, comparison tables, or downloadable reviews.

### Paper 6 — Tang et al. (2024), "SciAgents"
**Link:** https://arxiv.org/abs/2409.05556
- **Method:** Many agents + a knowledge graph work together to make scientific discoveries.
- **Data:** Materials-science knowledge graphs; shown through case studies.
- **Why it matters:** Shows agents cooperating for discovery.
- **Difference from mine:** It is for discovery in one science field, not a general literature-review helper.

### Paper 7 — "Towards an AI Co-scientist" (Google, 2025)
**Link:** https://arxiv.org/abs/2502.18864
- **Method:** Many AI agents cooperate to generate and improve scientific hypotheses.
- **Data:** Biomedical problems; some ideas were tested in a real lab (in vitro).
- **Why it matters:** Strong proof that multi-agent AI can help real science.
- **Difference from mine:** It generates lab hypotheses. Mine does literature review
  and finds research gaps — a different goal.

---

## Group 4 — Writing surveys/reports automatically

### Paper 8 — Liu et al. (2024), "AutoSurvey"
**Link:** https://arxiv.org/abs/2406.10252
- **Method:** The AI finds sources, makes an outline, writes sections at the same time, then improves them.
- **Data:** Survey topics; judged on citation quality (~82% recall) and content quality.
- **Why it matters:** Writes a full survey automatically.
- **Difference from mine:** It only writes surveys. It has no chat, no comparison view, and no gap finding.

### Paper 9 — "Agentic AutoSurvey" (2025)
**Link:** https://arxiv.org/abs/2509.18661
- **Method:** Four agents (search, clustering, writing, quality check) write a survey.
- **Data:** Six LLM research topics; scored 8.18/10 vs AutoSurvey's 4.77/10.
- **Why it matters:** Uses many agents to write better surveys.
- **Difference from mine:** Still only writes surveys. Not a full upload-and-analyze app.

### Paper 10 — Shao et al. (2024), "STORM"
**Link:** https://arxiv.org/abs/2402.14207
- **Method:** Before writing, it asks many questions from different views, makes an outline, then writes a long article.
- **Data:** FreshWiki (Wikipedia-style articles).
- **Why it matters:** Good way to plan and write reports.
- **Difference from mine:** It writes articles. It does not analyze each paper or find gaps.

---

## Simple comparison (the most important part)

| Paper | What it mainly does | Finds research gaps? | Full app for users? |
|-------|--------------------|:--------------------:|:-------------------:|
| 1 RAG | Answer questions | No | No |
| 2 PaperQA | Answer science questions | No | No |
| 3 Aytar | Search papers | No | No |
| 4 Rathod | Check paper quality | No | Yes |
| 5 ResearchAgent | Generate ideas | A little | No |
| 6 SciAgents | Scientific discovery | No | No |
| 7 AI Co-scientist | Make lab hypotheses | No | No |
| 8 AutoSurvey | Write surveys | No | No |
| 9 Agentic AutoSurvey | Write surveys | No | No |
| 10 STORM | Write articles | No | No |
| **MY PROJECT** | **Review + find gaps + report + chat** | **Yes** | **Yes** |

---

## Why my project is better (strengths)
1. **It does everything in one place.** Other papers do only one job. Mine can upload papers, summarize them, compare them, find research gaps, write a report, and chat — all together.
2. **It finds research gaps.** Most others do not focus on this. My project has a special agent just for finding gaps.
3. **It is a real working website.** It has login, projects, PDF upload, and a real database — not just a test or a demo.
4. **It does not make things up.** It answers using the user's own uploaded papers (RAG), so it is more trustworthy.
5. **It uses many agents smartly.** Some agents work at the same time (parallel) and some wait for others (sequential).
6. **It uses modern tools.** BGE-M3 + ChromaDB + Gemini AI.

## The gap my project fills (one sentence)
Other tools are split apart — one does questions, one writes surveys, one finds ideas.
**No tool does literature review AND research-gap finding together in one easy, trustworthy app — and that is exactly what my project does.**

---

## How to explain each paper (simple trick)
For every paper, just say three things:
1. What method it uses,
2. What it is for,
3. "…but it cannot do X, which my project can."
