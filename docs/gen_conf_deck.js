const pptxgen = require("pptxgenjs");
const p = new pptxgen();
p.layout = "LAYOUT_WIDE"; // 13.33 x 7.5

// --- academic style (matches the Canva reference): off-white, bold black caps,
//     plain left-aligned text, one restrained steel-blue accent ---
const BG = "F4F3EF", INK = "141414", SUB = "595959", ACCENT = "4E7CA8",
      BAND = "C9D7E3", RULE = "CFCEC8", BARLO = "B9C4CE", WHITE = "FFFFFF";
const F = "Arial";
const INCIT = "assets/incit2026_logo.png", SIAM = "assets/siam_logo.png";

function addLogos(s) {
  s.addShape(p.ShapeType.roundRect, { x: 10.74, y: 0.12, w: 0.8, h: 0.82, rectRadius: 0.05, fill: { color: WHITE }, line: { color: RULE, width: 0.75 } });
  s.addImage({ path: INCIT, x: 10.88, y: 0.2, w: 0.52, h: 0.6 });
  s.addShape(p.ShapeType.roundRect, { x: 11.62, y: 0.12, w: 0.82, h: 0.82, rectRadius: 0.05, fill: { color: WHITE }, line: { color: RULE, width: 0.75 } });
  s.addImage({ path: SIAM, x: 11.77, y: 0.21, w: 0.5, h: 0.64 });
}
function slide(bg) { const s = p.addSlide(); s.background = { color: bg || BG }; addLogos(s); return s; }
function title(s, t, align) {
  s.addText(t.toUpperCase(), { x: 0.7, y: 0.5, w: align === "center" ? 11.9 : 9.3, h: 0.75, isTextBox: true,
    align: align || "left", fontFace: F, fontSize: 32, bold: true, color: INK, charSpacing: 1 });
}
function bars(s, x, y, w, h, items, maxVal) {
  const base = y + h;
  s.addShape(p.ShapeType.line, { x, y: base, w, h: 0, line: { color: SUB, width: 1 } });
  const n = items.length, slot = w / n, bw = Math.min(1.4, slot * 0.46);
  items.forEach((it, i) => {
    const bh = (it.value / maxVal) * h, bx = x + i * slot + (slot - bw) / 2, by = base - bh;
    s.addShape(p.ShapeType.rect, { x: bx, y: by, w: bw, h: bh, fill: { color: it.color } });
    s.addText(it.valueLabel || String(it.value), { x: bx - 0.3, y: by - 0.4, w: bw + 0.6, h: 0.36,
      isTextBox: true, align: "center", fontFace: F, fontSize: 18, bold: true, color: INK, margin: 0 });
    s.addText(it.label, { x: bx - 0.5, y: base + 0.08, w: bw + 1.0, h: 0.5, isTextBox: true,
      align: "center", fontFace: F, fontSize: 13, color: SUB, margin: 0 });
  });
}
function table(s, rows, x, y, w, colW) {
  const data = rows.map((r, ri) => r.map(c => ({
    text: String(c),
    options: ri === 0
      ? { fill: "E6E5DF", color: INK, bold: true, fontFace: F, fontSize: 15, align: "center", valign: "middle" }
      : { fill: WHITE, color: INK, fontFace: F, fontSize: 15, align: "center", valign: "middle" },
  })));
  s.addTable(data, { x, y, w, colW, rowH: 0.5, border: { type: "solid", pt: 1, color: RULE }, align: "center", valign: "middle" });
}
// bold inline label + body text as one left-aligned paragraph
function labeled(s, x, y, w, label, body, size, color) {
  s.addText([{ text: label + "  ", options: { bold: true, color: INK } }, { text: body, options: { color: color || SUB } }],
    { x, y, w, h: 0.9, isTextBox: true, fontFace: F, fontSize: size || 15, lineSpacingMultiple: 1.12, valign: "top" });
}

// ===================================================================== 1 TITLE
let s = slide(BG);
s.addShape(p.ShapeType.rect, { x: 0, y: 2.5, w: 13.33, h: 1.9, fill: { color: BAND } });
s.addShape(p.ShapeType.triangle, { x: 11.3, y: 2.65, w: 2.1, h: 1.6, rotate: 90, fill: { color: ACCENT } });
s.addText("Design and Evaluation of a Multi-Agent RAG-Based Research Assistant for Academic Literature Analysis",
  { x: 0.75, y: 2.6, w: 10.2, h: 1.7, isTextBox: true, valign: "middle", fontFace: F, fontSize: 27, bold: true, color: INK, lineSpacingMultiple: 1.04 });
s.addText("Kyaw Tun, Apicha Deearom and Karn Yongsiriwit", { x: 0.75, y: 4.62, w: 11, h: 0.4, isTextBox: true, fontFace: F, fontSize: 15, color: INK });
s.addText("College of Digital Innovation Technology, Rangsit University, Thailand", { x: 0.75, y: 4.98, w: 11, h: 0.4, isTextBox: true, fontFace: F, fontSize: 13, color: SUB });
s.addText("The 10th International Conference on Information Technology (InCIT 2026)  ·  Paper 134", { x: 0.75, y: 6.5, w: 11, h: 0.4, isTextBox: true, fontFace: F, fontSize: 12, color: SUB });
s.addNotes("Good morning. Our paper is an AI research assistant for literature review: a team of small AI agents, each with one job, grounded on the user's own papers.");

// ===================================================================== 2 PROBLEM
s = slide(BG);
title(s, "The problem");
const probs = [
  ["Too many papers.", "Hundreds appear every week. No one can read them all."],
  ["Reading is slow.", "Summarising and comparing papers by hand takes weeks."],
  ["Gaps are hard to find.", "Spotting what has not yet been studied is the hardest step."],
  ["Chatbots make things up.", "General chatbots hallucinate and cannot use your own papers."],
];
probs.forEach((it, i) => {
  const col = i % 2, row = Math.floor(i / 2);
  const x = 0.75 + col * 6.1, y = 2.1 + row * 2.2;
  s.addText(it[0], { x, y, w: 5.6, h: 0.5, isTextBox: true, fontFace: F, fontSize: 20, bold: true, color: INK });
  s.addText(it[1], { x, y: y + 0.55, w: 5.6, h: 1.1, isTextBox: true, fontFace: F, fontSize: 15, color: SUB, lineSpacingMultiple: 1.2 });
});
s.addNotes("Four pains: too many papers, slow reading, hard-to-find gaps, and chatbots that make things up and cannot read your own papers.");

// ===================================================================== 3 APPROACH
s = slide(BG);
title(s, "Our approach");
s.addText("An AI assistant that answers only from your uploaded papers, with citations. It rests on two ideas.",
  { x: 0.75, y: 1.5, w: 11.8, h: 0.5, isTextBox: true, fontFace: F, fontSize: 17, color: INK });
s.addShape(p.ShapeType.line, { x: 6.66, y: 2.4, w: 0, h: 3.6, line: { color: RULE, width: 1 } });
s.addText("RAG — grounding", { x: 0.75, y: 2.45, w: 5.6, h: 0.5, isTextBox: true, fontFace: F, fontSize: 21, bold: true, color: INK });
s.addText("Retrieval-Augmented Generation. The system first finds the right passages from your papers, then answers using them. Like an open-book exam: it looks things up before it speaks, so fewer made-up facts.",
  { x: 0.75, y: 3.05, w: 5.55, h: 3.0, isTextBox: true, fontFace: F, fontSize: 16, color: SUB, lineSpacingMultiple: 1.25 });
s.addText("Multi-agent", { x: 7.0, y: 2.45, w: 5.6, h: 0.5, isTextBox: true, fontFace: F, fontSize: 21, bold: true, color: INK });
s.addText("Instead of one AI doing everything, a team of five small agents each do one job. Like a group project: smaller jobs are easier to get right and easier to check.",
  { x: 7.0, y: 3.05, w: 5.55, h: 3.0, isTextBox: true, fontFace: F, fontSize: 16, color: SUB, lineSpacingMultiple: 1.25 });
s.addNotes("Our approach in one line: answer only from the uploaded papers, with citations. Two ideas: RAG grounds answers (open-book exam); multi-agent splits the work into five simple jobs (group project).");

// ===================================================================== 4 METHODOLOGY — ARCHITECTURE
s = slide(BG);
title(s, "Methodology — architecture");
s.addImage({ path: "diagrams/01-system-architecture-color.png", x: 0.7, y: 1.75, w: 5.55, h: 4.9 });
labeled(s, 6.8, 2.0, 5.8, "Presentation —", "React web app for upload, chat, compare, gaps and report.", 16);
labeled(s, 6.8, 3.15, 5.8, "Application —", "FastAPI with LangGraph runs the five agents in order.", 16);
labeled(s, 6.8, 4.3, 5.8, "Data —", "ChromaDB for search, PostgreSQL for records, and the model.", 16);
s.addText("The model is pluggable: run it free locally (Ollama) or with your own cloud key (BYOK).",
  { x: 6.8, y: 5.55, w: 5.8, h: 0.9, isTextBox: true, fontFace: F, fontSize: 14, italic: true, color: SUB, lineSpacingMultiple: 1.15 });
s.addNotes("The diagram shows three layers: the React web app on top; the FastAPI and LangGraph application layer that runs the five agents; and the data layer with ChromaDB, PostgreSQL, and the model. The model is swappable.");

// ===================================================================== 5 METHODOLOGY — PIPELINE
s = slide(BG);
title(s, "Methodology — how it works");
s.addImage({ path: "diagrams/02-user-workflow-color.png", x: 0.7, y: 1.72, w: 5.5, h: 5.03 });
s.addText("Two phases.", { x: 6.5, y: 1.9, w: 6.1, h: 0.4, isTextBox: true, fontFace: F, fontSize: 17, bold: true, color: INK });
labeled(s, 6.5, 2.4, 6.1, "Ingestion (once per paper) —", "read the PDF, split into ~200-word chunks, embed each, and store in ChromaDB.", 15);
labeled(s, 6.5, 3.55, 6.1, "Reasoning (per question) —", "retrieve the top-6 chunks, then the agents summarise, compare, find gaps, and write the report.", 15);
s.addText("Every answer cites the passages it used.", { x: 6.5, y: 4.85, w: 6.1, h: 0.4, isTextBox: true, fontFace: F, fontSize: 15, italic: true, color: SUB });
s.addText("Settings:  ~200-word chunks (40 overlap)  ·  all-MiniLM-L6-v2 (384-d)  ·  top-k = 6",
  { x: 6.5, y: 5.55, w: 6.1, h: 0.8, isTextBox: true, fontFace: F, fontSize: 14, bold: true, color: ACCENT, lineSpacingMultiple: 1.15 });
s.addNotes("Two phases. Ingestion, once per paper: read, chunk, embed, store. Reasoning, per question: retrieve top-6, then summarise, compare, find gaps, and write the report. Settings as shown.");

// ===================================================================== 6 METHODOLOGY — AGENTS
s = slide(BG);
title(s, "Methodology — the five agents");
const agents = [
  ["Retrieval —", "finds the most relevant passages."],
  ["Summarise —", "writes a short summary of each paper."],
  ["Compare —", "builds a side-by-side comparison table."],
  ["Gap detection —", "points out what is not yet studied."],
  ["Report —", "writes the full literature review."],
  ["Orchestrator —", "LangGraph runs the agents in the right order."],
];
agents.forEach((a, i) => {
  const col = i % 2, row = Math.floor(i / 2);
  const x = 0.75 + col * 6.2, y = 1.75 + row * 1.15;
  labeled(s, x, y, 5.9, a[0], a[1], 17);
});
s.addShape(p.ShapeType.line, { x: 0.75, y: 5.5, w: 11.85, h: 0, line: { color: RULE, width: 1 } });
s.addText([{ text: "Grounding.  ", options: { bold: true, color: INK } },
  { text: "Every agent uses only the retrieved passages, cites every source, and returns a fixed structured output — its main guard against hallucination.", options: { color: SUB } }],
  { x: 0.75, y: 5.7, w: 11.85, h: 1.0, isTextBox: true, fontFace: F, fontSize: 15, lineSpacingMultiple: 1.15 });
s.addNotes("Five agents, each one job, plus the orchestrator. The key point is grounding: every agent uses only the retrieved passages and cites its sources, which is how we prevent hallucination.");

// ===================================================================== 7 EVALUATION + JUDGE
s = slide(BG);
title(s, "Evaluation");
labeled(s, 0.75, 1.55, 11.8, "Corpus —", "15 research papers.   Benchmark — 45 answerable + 12 unanswerable questions, with reference answers.   Model — local qwen2.5:14b.", 15, INK);
s.addText("How we grade — LLM-as-a-judge", { x: 0.75, y: 2.75, w: 9, h: 0.4, isTextBox: true, fontFace: F, fontSize: 18, bold: true, color: INK });
const jbox = (x, w, t, sub, emph) => {
  s.addShape(p.ShapeType.roundRect, { x, y: 3.35, w, h: 1.25, rectRadius: 0.06, fill: { color: emph ? ACCENT : WHITE }, line: { color: emph ? ACCENT : SUB, width: 1.25 } });
  s.addText(t, { x: x + 0.1, y: 3.52, w: w - 0.2, h: 0.5, isTextBox: true, align: "center", fontFace: F, fontSize: 16, bold: true, color: emph ? WHITE : INK });
  s.addText(sub, { x: x + 0.1, y: 4.04, w: w - 0.2, h: 0.45, isTextBox: true, align: "center", fontFace: F, fontSize: 12.5, color: emph ? "E4ECF3" : SUB });
};
jbox(0.75, 3.3, "System's answer", "from qwen2.5:14b", false);
s.addText("→", { x: 4.1, y: 3.68, w: 0.6, h: 0.6, isTextBox: true, align: "center", fontFace: F, fontSize: 30, bold: true, color: ACCENT, margin: 0 });
jbox(4.75, 3.9, "Judge — Claude (Anthropic)", "an independent, stronger AI model", true);
s.addText("→", { x: 8.7, y: 3.68, w: 0.6, h: 0.6, isTextBox: true, align: "center", fontFace: F, fontSize: 30, bold: true, color: ACCENT, margin: 0 });
jbox(9.35, 3.25, "Scores", "Correct?  Faithful?", false);
s.addText([{ text: "What is the judge?  ", options: { bold: true, color: INK } },
  { text: "A separate, stronger AI — Claude by Anthropic — grades each answer by fixed rules: is it correct, and is every fact backed by a source? It is independent and never grades its own work.", options: { color: SUB } }],
  { x: 0.75, y: 5.1, w: 11.85, h: 1.3, isTextBox: true, fontFace: F, fontSize: 15, lineSpacingMultiple: 1.2 });
s.addNotes("Setup: 15 papers, 45 answerable plus 12 unanswerable questions, local 14B. The judge is Claude by Anthropic — a stronger, independent AI that grades answers by fixed rules and never grades its own work. A human check is planned.");

// ===================================================================== 8 RESULTS
s = slide(BG);
title(s, "Results");
const stats = [
  ["0.80", "Recall@5", "finds the right paper in the top-5"],
  ["0.88", "Faithfulness", "answers stay true to the sources"],
  ["0.85", "Table accuracy", "comparison-table cells correct"],
  ["0.58", "Correctness", "answers fully correct"],
  ["~30 s", "Speed", "per chat answer (local)"],
  ["$0", "Cost", "runs free on a local model"],
];
stats.forEach((st, i) => {
  const col = i % 3, row = Math.floor(i / 3);
  const x = 0.75 + col * 4.05, y = 1.9 + row * 2.3;
  if (col > 0) s.addShape(p.ShapeType.line, { x: x - 0.15, y: y + 0.1, w: 0, h: 1.7, line: { color: RULE, width: 1 } });
  s.addText(st[0], { x, y, w: 3.7, h: 0.9, isTextBox: true, fontFace: F, fontSize: 44, bold: true, color: ACCENT });
  s.addText(st[1], { x, y: y + 1.0, w: 3.7, h: 0.4, isTextBox: true, fontFace: F, fontSize: 17, bold: true, color: INK });
  s.addText(st[2], { x, y: y + 1.42, w: 3.7, h: 0.5, isTextBox: true, fontFace: F, fontSize: 13, color: SUB });
});
s.addNotes("Main numbers: strong retrieval (0.80), very faithful (0.88), good comparison tables (0.85), correctness 0.58, about 30 seconds per answer, zero cost on a local model.");

// ===================================================================== 9 EXP 1
s = slide(BG);
title(s, "Experiment 1 — model size");
bars(s, 1.0, 2.2, 5.4, 3.3, [
  { label: "Qwen 3B", value: 0.47, color: BARLO, valueLabel: "0.47" },
  { label: "Qwen 7B", value: 0.40, color: BARLO, valueLabel: "0.40" },
  { label: "Qwen 14B", value: 0.58, color: ACCENT, valueLabel: "0.58" },
], 0.65);
s.addText("Answer correctness", { x: 1.0, y: 5.75, w: 5.4, h: 0.4, isTextBox: true, align: "center", fontFace: F, fontSize: 13, italic: true, color: SUB });
labeled(s, 7.0, 2.3, 5.5, "Question —", "does a larger model give better answers?", 16, INK);
labeled(s, 7.0, 3.4, 5.5, "Finding —", "14B is the most accurate but about 5x slower. The 7B gave no gain over the 3B — size only paid off at 14B.", 16);
s.addNotes("Three model sizes, same retrieval. 14B is best but slow; 7B was no better than 3B.");

// ===================================================================== 10 EXP 2
s = slide(BG);
title(s, "Experiment 2 — value of retrieval");
bars(s, 1.0, 2.2, 5.4, 3.3, [
  { label: "Full system (RAG)", value: 0.60, color: ACCENT, valueLabel: "0.60" },
  { label: "Model alone (no RAG)", value: 0.04, color: BARLO, valueLabel: "0.04" },
], 0.65);
s.addText("Answer correctness", { x: 1.0, y: 5.75, w: 5.4, h: 0.4, isTextBox: true, align: "center", fontFace: F, fontSize: 13, italic: true, color: SUB });
labeled(s, 7.0, 2.3, 5.5, "Question —", "what happens without the papers?", 16, INK);
labeled(s, 7.0, 3.4, 5.5, "Finding —", "0.60 with retrieval vs 0.04 without — about 15x better. The papers are what make the assistant useful.", 16);
s.addNotes("The 14B model alone, no papers, drops from 0.60 to 0.04. Retrieval is the key.");

// ===================================================================== 11 EXP 3-5
s = slide(BG);
title(s, "Experiments 3–5");
s.addText("Retrieval depth", { x: 0.75, y: 1.7, w: 3.9, h: 0.4, isTextBox: true, fontFace: F, fontSize: 16, bold: true, color: INK });
table(s, [["k", "Recall@k"], ["3", "0.71"], ["5", "0.80"], ["8", "0.84"], ["10", "0.84"]], 0.75, 2.15, 3.6, [1.8, 1.8]);
s.addText("More passages help up to k ≈ 8, then level off.", { x: 0.75, y: 4.85, w: 3.8, h: 0.8, isTextBox: true, fontFace: F, fontSize: 13.5, color: SUB, lineSpacingMultiple: 1.1 });
s.addText("Corpus size", { x: 4.75, y: 1.7, w: 3.9, h: 0.4, isTextBox: true, fontFace: F, fontSize: 16, bold: true, color: INK });
table(s, [["Papers", "R@5", "Corr."], ["10", "0.87", "0.68"], ["15", "0.87", "0.65"]], 4.75, 2.15, 3.8, [1.4, 1.2, 1.2]);
s.addText("Scales from 10 to 15 papers with almost no loss.", { x: 4.75, y: 3.85, w: 3.8, h: 0.9, isTextBox: true, fontFace: F, fontSize: 13.5, color: SUB, lineSpacingMultiple: 1.1 });
s.addText("Stability", { x: 8.8, y: 1.7, w: 3.9, h: 0.4, isTextBox: true, fontFace: F, fontSize: 16, bold: true, color: INK });
table(s, [["Model", "25Q", "45Q"], ["3B", "0.48", "0.47"], ["7B", "0.40", "0.40"], ["14B", "0.60", "0.58"]], 8.8, 2.15, 3.8, [1.4, 1.2, 1.2]);
s.addText("Scores barely change between 25 and 45 questions.", { x: 8.8, y: 4.35, w: 3.85, h: 0.9, isTextBox: true, fontFace: F, fontSize: 13.5, color: SUB, lineSpacingMultiple: 1.1 });
s.addNotes("Three checks. Depth: best at k=8. Corpus: scales from 10 to 15 papers. Stability: results barely change between 25 and 45 questions.");

// ===================================================================== 12 EXP 6
s = slide(BG);
title(s, "Experiment 6 — multi-agent vs single prompt");
bars(s, 1.0, 2.2, 5.4, 3.3, [
  { label: "Full multi-agent", value: 0.60, color: ACCENT, valueLabel: "0.60" },
  { label: "Single-prompt RAG", value: 0.40, color: BARLO, valueLabel: "0.40" },
], 0.65);
s.addText("Answer correctness  (same model, same retrieval)", { x: 1.0, y: 5.75, w: 5.4, h: 0.4, isTextBox: true, align: "center", fontFace: F, fontSize: 12.5, italic: true, color: SUB });
labeled(s, 7.0, 2.3, 5.5, "Question —", "is the multi-agent design better than one plain prompt?", 16, INK);
labeled(s, 7.0, 3.5, 5.5, "Finding —", "same model and same passages, but no agents = 0.40; with agents = 0.60 (+50%). The win comes from the richer context the agents build.", 16);
s.addNotes("The key experiment. Same model, same passages, but no agents gives 0.40 vs 0.60. The agents add real value, mostly from the extra context they build.");

// ===================================================================== 13 FINDINGS + LIMITS
s = slide(BG);
title(s, "What we learned");
s.addShape(p.ShapeType.line, { x: 6.66, y: 1.7, w: 0, h: 4.4, line: { color: RULE, width: 1 } });
s.addText("Takeaways", { x: 0.75, y: 1.65, w: 5.5, h: 0.5, isTextBox: true, fontFace: F, fontSize: 19, bold: true, color: INK });
s.addText([
  { text: "Retrieval is the main driver of accuracy.", options: { bullet: true, breakLine: true } },
  { text: "Grounding keeps answers faithful (0.88).", options: { bullet: true, breakLine: true } },
  { text: "The multi-agent design adds real value (0.60 vs 0.40).", options: { bullet: true, breakLine: true } },
  { text: "Runs free and private on a local model.", options: { bullet: true } },
], { x: 0.75, y: 2.3, w: 5.6, h: 3.8, isTextBox: true, fontFace: F, fontSize: 16, color: INK, paraSpaceAfter: 12, lineSpacingMultiple: 1.15 });
s.addText("Limitations", { x: 7.0, y: 1.65, w: 5.5, h: 0.5, isTextBox: true, fontFace: F, fontSize: 19, bold: true, color: INK });
s.addText([
  { text: "Correctness 0.58 — a helper to verify, not an autonomous reviewer.", options: { bullet: true, breakLine: true } },
  { text: "Weak at refusing out-of-corpus questions (0.30).", options: { bullet: true, breakLine: true } },
  { text: "One judge model; a modest benchmark.", options: { bullet: true, breakLine: true } },
  { text: "Single-model case study; no human study yet.", options: { bullet: true } },
], { x: 7.0, y: 2.3, w: 5.6, h: 3.8, isTextBox: true, fontFace: F, fontSize: 16, color: INK, paraSpaceAfter: 12, lineSpacingMultiple: 1.15 });
s.addNotes("Takeaways on the left, limits on the right. We present the tool as a verification-required helper, not an autonomous reviewer.");

// ===================================================================== 14 FUTURE WORK
s = slide(BG);
title(s, "Future work");
const fut = [
  ["Stronger retrieval —", "add BGE-M3 with re-ranking, the clearest way to raise accuracy."],
  ["Refusal guardrail —", "make the system decline questions the papers do not cover."],
  ["Bigger evaluation —", "more papers and questions; a human-verified check of the judge."],
  ["User study —", "two to three expert reviewers and a usability (SUS) questionnaire."],
];
fut.forEach((f, i) => {
  const col = i % 2, row = Math.floor(i / 2);
  const x = 0.75 + col * 6.2, y = 2.1 + row * 2.1;
  labeled(s, x, y, 5.9, f[0], f[1], 17);
});
s.addNotes("Four next steps: stronger retrieval, a refusal guardrail, a bigger evaluation, and a real user study with experts.");

// ===================================================================== 15 THANK YOU
s = slide(BG);
s.addShape(p.ShapeType.rect, { x: 0, y: 2.5, w: 13.33, h: 1.9, fill: { color: BAND } });
s.addShape(p.ShapeType.triangle, { x: 11.3, y: 2.65, w: 2.1, h: 1.6, rotate: 90, fill: { color: ACCENT } });
s.addText("Thank you", { x: 0.75, y: 2.72, w: 10, h: 0.9, isTextBox: true, fontFace: F, fontSize: 40, bold: true, color: INK });
s.addText("A multi-agent RAG assistant that reads your papers, answers with citations, and finds research gaps — grounded, private, and free to run.",
  { x: 0.75, y: 3.65, w: 10.2, h: 0.7, isTextBox: true, fontFace: F, fontSize: 15, color: INK, lineSpacingMultiple: 1.1 });
s.addText("Kyaw Tun, Apicha Deearom and Karn Yongsiriwit  ·  Rangsit University  ·  InCIT 2026",
  { x: 0.75, y: 4.62, w: 11.5, h: 0.4, isTextBox: true, fontFace: F, fontSize: 13, color: SUB });
s.addText("Questions welcome.", { x: 0.75, y: 6.5, w: 11, h: 0.4, isTextBox: true, fontFace: F, fontSize: 13, italic: true, color: SUB });
s.addNotes("Summary in one line, then thank the audience and take questions. Remember the three points: grounding, multi-agent value, and retrieval is the key.");

p.writeFile({ fileName: "C:/Users/kyawt/Desktop/Research Assistant AI Agent/Research_Presentation_Conference.pptx" })
  .then(f => console.log("WROTE", f));
