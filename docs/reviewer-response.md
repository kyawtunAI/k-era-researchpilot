# Response to Reviewers — InCIT 2026, Submission 134

**Title:** Design and Evaluation of a Multi-Agent RAG-Based Research Assistant for Academic Literature Analysis
**Authors:** Kyaw Tun, Apicha Deearom, Karn Yongsiriwit

Thank you to the committee and the three reviewers for the helpful comments. We have made every change below. Section and table numbers refer to the revised paper.

---

## Reviewer 1

**1. The work combines existing ideas; add a baseline or soften the claim.**
We added a new test (**Experiment 6, Table IX**). We built a simple "single-prompt" version that uses the **same model and the same retrieved passages** as our full system, but with **no agents** — just one plain prompt. On the same 25 questions, our full multi-agent system was correct **0.60 of the time, versus 0.40** for the simple version. So the agent design adds real, measurable quality. We also state clearly that our contribution is a complete, working, and tested system rather than a brand-new algorithm.

**2. Some numbers between tables look inconsistent.**
They came from different question sets, which we now say plainly:
- **Recall@5 0.80 (Table III) vs 0.87 (Table VII):** Table III uses all 45 questions; Table VII uses the 37 questions that both the 10- and 15-paper corpora can answer. Same retriever, smaller set.
- **Speed ~30 s (Table III) vs 47 s (Table IV):** the ~30 s is the usual time on the 25-question pilot set; the 47 s is the average over the 45-question run, pushed up by a few long questions.

**3. 0.58 correctness may be too low to trust.**
We now say how the tool should be used: it is a **helper that speeds up a review and must be checked by the user**, not an automatic reviewer you can trust blindly. Every answer is shown next to its sources so the user can confirm it.

**4. One LLM judge does the most important grading; name it and check it.**
We now name the judge: **Claude (Anthropic)**, a stronger model than the qwen2.5:14b being tested. We added the exact grading rules, and we plan to have a person double-check a small sample of the judge's grades before the full user study.

---

## Reviewer 2

**1. How do you check that answers match the source papers?**
We explain this in the Discussion. Every answer shows the passages it used (for example [1], [2]), and our **faithfulness score of 0.88** measures exactly this: how often every fact in an answer is backed by a cited passage. Adding an automatic checker that flags unsupported sentences is listed as future work.

**2. The test set is small.**
We agree and now say so. Making the benchmark bigger, with more papers and more questions, is part of our planned future work.

**3. Give more detail on how the judge scores answers.**
We added the rules: an answer is **correct** only if it matches both the written reference answer and the source paper (with partial credit for partly-right answers); **faithful** only if every fact is backed by a passage with no wrong source; and a comparison-table cell is **accurate** only if it matches the paper.

---

## Reviewer 3

**1. You rely too much on ROUGE and BERTScore, which are weak.**
We now treat these two only as **secondary** scores, because they punish good summaries that use different words. We rely mainly on the judge's coverage and faithfulness scores, with human ratings planned.

**2. You should have 2–3 experts evaluate it.**
Agreed. Our planned user study will include **two or three independent researchers or lecturers** plus a usability questionnaire.

**3. Explain the out-of-corpus refusal prompt in detail.**
We added a paragraph on this. The chat prompt is written to be **very helpful** — it is told never to refuse a reasonable question and to give the closest related information when a detail is missing. So for questions the papers do not cover, the model answers from its own memory instead of refusing. Our fix is a **guardrail**: tell the model to answer only when a retrieved passage is relevant, and refuse otherwise, using a minimum similarity score so weak matches trigger a refusal.

**4. 0.30 abstention means 70% wrongly answered; MRR@5 0.65 and correctness 0.58 are low.**
We address these together. Most of the wrong answers and the low refusal rate come from retrieval and prompting, so our two clearest fixes are a **stronger retriever** (BGE-M3 with re-ranking) and the **refusal guardrail** above. Read with the "check-before-use" posture, the current numbers are honest limits, not final claims.

---

## Summary of changes
- New **Experiment 6 + Table IX**: full system 0.60 vs single-prompt 0.40.
- Judge named (**Claude, Anthropic**) with clear grading rules.
- Two number mismatches explained (question subsets).
- New text: how answers are checked, and the "check-before-use" posture.
- New paragraph on the refusal prompt and the planned guardrail.
- ROUGE/BERTScore moved to secondary; main metrics made clear.
- Bigger test set, 2–3 expert reviewers, and judge checking added to future work.
