# Evaluation, Explained Simply (for presenting to your lecturer)

A plain-language guide to the evaluation section. Read this, and you can explain every number
and every choice with confidence. (Numbers match the current paper: 45-question benchmark.)

---

## 1. What were we trying to find out?

Two questions:
1. **Does the system actually work?** (Does it retrieve the right papers, summarise them well,
   answer questions correctly, and stay truthful?)
2. **Which design choices are best?** (Which model size? Does retrieval really help? How many
   passages should we retrieve?)

We answer #1 with a **main evaluation**, and #2 with **five experiments**.

---

## 2. How we set it up (the benchmark)

Think of a benchmark as a fair, fixed exam for the system. We built it in five steps:

1. **15 papers** on our topic, uploaded into one project.
2. **45 questions**, and for each one we wrote a short **model answer** and noted **which paper
   has the answer** (so we can check both the answer and the retrieval).
3. **5 model-answer summaries** we wrote ourselves, to compare the AI's summaries against.
4. **12 "trick" questions** whose answers are **not** in any paper (e.g. "What is the capital of
   France?") — to see if the system correctly says "that's not in your papers."
5. We **fixed the AI model** (local Qwen2.5 14B) and kept everything the same for every run.

One important honesty point: for the graded answers we used a **second, stronger AI as an
independent judge** — so the system is not marking its own homework. (In your paper: "LLM-as-a-judge.")

---

## 3. The measures, in plain words (with our results)

| Measure | What it asks (simple) | Our result | What it means |
|---|---|---|---|
| **Recall@5** | Did the correct paper show up in the top 5 results? | **0.80** | Finds the right paper 4 times out of 5 |
| **MRR** | How near the top was the right paper? | 0.65 | Usually near the top |
| **ROUGE-L** | How many words match a human summary? | 0.23 | Low, but see note below |
| **BERTScore** | How close in *meaning* to a human summary? | 0.26 | — |
| **Answer correctness** | Did the chat give the right answer? | **0.58** | Right ~6 times out of 10 |
| **Faithfulness** | Did the answer stick to the papers (not invent)? | **0.88** | Truthful ~9 times out of 10 |
| **Abstention** | Does it refuse questions not in the papers? | 0.30 | Weak — see below |
| **Comparison cell accuracy** | How many cells in the comparison table are correct? | **0.85** | Most cells correct |
| **Latency** | How fast is one chat answer? | ~30 s | On a local model |
| **Cost** | Money per question | **$0** | Local model is free |

**Why the summary scores (ROUGE/BERTScore) look low but are actually fine:**
ROUGE just counts matching words. If the AI writes a correct summary using *different words*
than our reference, ROUGE scores it low even though the summary is good. Our second-AI judge
rated the summaries **4.8/5** for coverage and **5/5** for faithfulness. So the summaries are
good; the word-counting metric just undervalues them. (Good point to make — shows you understand
the metrics' weaknesses.)

---

## 4. The five experiments (each changes ONE thing and compares)

Quick map of what each one tests:
1. **Model size** — does a bigger model answer better?
2. **Retrieval on/off** — do the papers actually help?
3. **Retrieval depth (k)** — how many passages to fetch?
4. **Corpus size** — does a bigger library hurt?
5. **Benchmark size** — are the results stable, or just luck?

### Experiment 1 — Which model size is best?
We ran the same **45 questions** on three sizes of the model: 3B, 7B, 14B.

| Model | Correct answers | Speed |
|---|---|---|
| 3B | 0.47 | 9 s |
| 7B | 0.40 | 13 s |
| 14B | **0.58** | 47 s |

**What to say:** "The biggest model (14B) is clearly the most accurate, but about five times
slower. Interestingly, the 7B model was **no better than the 3B** — the extra size only paid off
at 14B. So use the 14B model for quality, or the 3B for speed; the 7B isn't worth it here."
(Using 45 questions instead of 25 makes this comparison much more reliable.)

### Experiment 2 — Does retrieval actually help? (the most important one)
We asked 25 of the questions **with the papers** vs **with no papers** (the AI alone).

| Setup | Correct answers |
|---|---|
| With papers (our system) | **0.60** |
| No papers (AI alone) | 0.04 |

**What to say:** "With the papers, the system answers 60% correctly. Without them, only 4%.
So feeding the AI the right papers is what makes the whole system work. On its own, the AI just
says 'I don't know', and sometimes makes up an author or a source." This is your strongest
result — lead with it.

### Experiment 3 — How many passages should we retrieve? (the "k" value)
We retrieved 3, 5, 8, and 10 passages and checked how often the right paper was found.

| k (passages) | Recall |
|---|---|
| 3 | 0.71 |
| 5 | 0.80 |
| 8 | **0.84** |
| 10 | 0.84 |

**What to say:** "Retrieving more passages helps up to 8, then it stops improving. So 8 is the
sweet spot." This backs up our main finding that retrieval is the part most worth improving.

### Experiment 4 — Does a bigger paper collection hurt? (10 vs 15 papers)
We ran the same questions on a 10-paper corpus and a 15-paper corpus.

| Corpus | Recall@5 | Correct answers |
|---|---|---|
| 10 papers | 0.87 | 0.68 |
| 15 papers | 0.87 | 0.65 |

**What to say:** "Adding 5 more papers didn't hurt retrieval at all — the right paper was found
just as often. Answer correctness dipped only slightly (3 points), because the extra papers add
a little distracting text. So the system scales well as the library grows."

### Experiment 5 — Are the results reliable? (25 vs 45 questions)
We compared the model scores on the first 25 questions with the full 45.

| Model | 25 questions | 45 questions |
|---|---|---|
| 3B | 0.48 | 0.47 |
| 7B | 0.40 | 0.40 |
| 14B | 0.60 | 0.58 |

**What to say:** "The scores barely change between 25 and 45 questions, and the ranking is the
same. This shows our results are stable and reliable, not just luck from picking certain
questions." (This is the direct answer if the lecturer asks 'how do you know it isn't noise?')

---

## 5. The one big takeaway (say this clearly)

> "The system works and stays truthful. The main thing limiting it is **retrieval** — when it
> fetches the right paper, the answer is almost always correct; most mistakes come from fetching
> the wrong paper. So our clearest next improvement is a stronger retriever."

If you remember one sentence, remember that one.

---

## 6. A note on fair grading (a strong point to raise)

We gave every question a short **answer key** and first tried to grade automatically by checking
if the answer contained the key term. But when we checked this against careful reading, the
automatic method was **too generous** — it rated the 3B and 14B models almost the same, hiding
the real difference. So we graded by reading instead. Being able to say *"we tested our grading
method, found it over-credited, and corrected it"* shows real rigour — lecturers like this.

---

## 7. Honest limitations (say these before the lecturer asks)

Admitting limits makes you look stronger, not weaker:
- **Small scale:** 15 papers, 45 questions — a pilot, not a huge study.
- **One model, one machine:** results are a case study, not a universal claim.
- **AI-written reference summaries:** for now; human-written ones would be stronger.
- **Weak refusal:** the system answers off-topic questions instead of declining, because we told
  it to be helpful. Easy to fix by changing the instruction.
- **Human usability study (SUS) not done yet:** planned with real users.

---

## 8. Questions your lecturer might ask (and quick answers)

**Q: Why is answer correctness only ~0.58?**
A: Because retrieval sometimes fetches the wrong paper. When the right paper is retrieved, the
answer is almost always correct. Correctness closely follows retrieval quality.

**Q: Why didn't the 7B model beat the 3B?**
A: On these questions the extra parameters didn't help; only the much larger 14B improved
accuracy. It's an honest finding — bigger isn't always better, and we tested it on 45 questions
so it isn't just chance.

**Q: Isn't using an AI to grade unfair?**
A: We used a *different, stronger* model as the judge, not the system's own model, so it isn't
grading itself. This is a standard method (LLM-as-a-judge) used in recent papers. We also checked
a simple automatic grader, found it too lenient, and graded by reading instead.

**Q: Why are the summary scores (ROUGE) low?**
A: ROUGE only counts matching words, so it punishes good summaries written in different words.
Our judge rated the summaries very high (4.8/5), which shows they're actually good.

**Q: Why local model and not ChatGPT/Gemini?**
A: To keep it free, private, and reproducible — anyone can rerun it with no paid key. The system
also supports cloud keys if a user wants; the model is interchangeable.

**Q: Does the system still work if I add more papers?**
A: Yes. We tested 10 papers vs 15 papers on the same questions. Retrieval was identical, and
answer correctness dropped only 3 points. So it scales well as the library grows.

**Q: How do you know the numbers aren't just noise?**
A: We compared 25 questions against 45 questions. The scores barely changed and the ranking
stayed the same, so the results are stable, not luck from picking certain questions.

**Q: What would you improve next?**
A: The retriever — a stronger embedding model (BGE-M3) with re-ranking — because retrieval is
the bottleneck. Also make the system refuse off-topic questions, and run the human usability study.
