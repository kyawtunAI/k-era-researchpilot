const pptxgen = require("pptxgenjs");
const p = new pptxgen();
p.layout = "LAYOUT_WIDE"; // 13.33 x 7.5

const INK = "1E2A36", PRI = "22507A", ACC = "1FA091", AMBER = "D98A1E",
      LIGHT = "EEF3F8", TINT = "F5F7FA", RULE = "D8E0E8", SUB = "5C6975",
      WHITE = "FFFFFF", HUMAN = "D98A1E", AI = "22507A", BOTH = "1FA091";
const HEAD = "Calibri", BODY = "Calibri";
const DIAG = "diagrams/";

function slide(bg) { const s = p.addSlide(); s.background = { color: bg || WHITE }; return s; }
function title(s, kicker, t) {
  s.addShape(p.ShapeType.rect, { x: 0.7, y: 0.52, w: 0.16, h: 0.16, fill: { color: ACC } });
  s.addText(kicker.toUpperCase(), { x: 0.95, y: 0.44, w: 11.6, h: 0.3, isTextBox: true, fontFace: BODY, fontSize: 12, bold: true, color: ACC, charSpacing: 2 });
  s.addText(t, { x: 0.7, y: 0.78, w: 12.0, h: 0.7, isTextBox: true, fontFace: HEAD, fontSize: 30, bold: true, color: INK });
}
function card(s, x, y, w, h, fill) {
  s.addShape(p.ShapeType.roundRect, { x, y, w, h, rectRadius: 0.08, fill: { color: fill || LIGHT }, line: { color: RULE, width: 1 } });
}
function tag(s, x, y, text, color) {
  s.addShape(p.ShapeType.roundRect, { x, y, w: 0.95, h: 0.32, rectRadius: 0.16, fill: { color } });
  s.addText(text, { x, y, w: 0.95, h: 0.32, isTextBox: true, align: "center", valign: "middle", fontFace: BODY, fontSize: 10, bold: true, color: WHITE, margin: 0 });
}
function table(s, rows, x, y, w, colW, hdr) {
  const data = rows.map((r, ri) => r.map((c, ci) => ({
    text: String(c),
    options: ri === 0
      ? { fill: hdr || PRI, color: WHITE, bold: true, fontFace: BODY, fontSize: 13, align: ci === 0 ? "left" : "center", valign: "middle" }
      : { fill: ri % 2 ? TINT : WHITE, color: INK, fontFace: BODY, fontSize: 12.5, align: ci === 0 ? "left" : "center", valign: "middle" },
  })));
  s.addTable(data, { x, y, w, colW, rowH: 0.42, border: { type: "solid", pt: 1, color: RULE }, valign: "middle", margin: [2, 6, 2, 6] });
}

// ===================================================================== 1 COVER
let s = slide(PRI);
s.addShape(p.ShapeType.rect, { x: 0, y: 5.95, w: 13.33, h: 1.55, fill: { color: "1B4166" } });
s.addText("AI PRODUCT PITCH", { x: 0.8, y: 1.5, w: 10, h: 0.4, isTextBox: true, fontFace: BODY, fontSize: 15, bold: true, color: ACC, charSpacing: 3 });
s.addText("PaperPilot", { x: 0.8, y: 2.0, w: 11.5, h: 1.1, isTextBox: true, fontFace: HEAD, fontSize: 56, bold: true, color: WHITE });
s.addText("Your AI research co-pilot — read your papers, answer with citations, and find the gaps worth studying.",
  { x: 0.8, y: 3.25, w: 11.0, h: 0.9, isTextBox: true, fontFace: BODY, fontSize: 20, color: "CFE0EC", lineSpacingMultiple: 1.1 });
s.addText("Domain: Learning & Research", { x: 0.8, y: 4.4, w: 10, h: 0.4, isTextBox: true, fontFace: BODY, fontSize: 15, italic: true, color: "9FC0D6" });
s.addText("Group __ · [Your names & roles]     ·     Final Presentation", { x: 0.8, y: 6.25, w: 11.5, h: 0.5, isTextBox: true, fontFace: BODY, fontSize: 14, color: "CFE0EC" });
s.addNotes("Hi, we are Group __. Our AI product is PaperPilot — a research co-pilot that reads your papers, answers with citations, and finds research gaps. It is in the learning and research domain.");

// ===================================================================== 2 PROBLEM
s = slide(WHITE);
title(s, "The problem", "Research reading is slow and overwhelming");
const probs = [
  ["Too many papers", "Hundreds of new papers appear every week. Students cannot read them all."],
  ["Reading takes weeks", "Reading, summarising and comparing papers by hand is very slow."],
  ["Hard to find gaps", "Spotting what has not been studied yet is the hardest part of a review."],
  ["Chatbots make things up", "General chatbots give wrong facts and cannot use your own papers."],
];
probs.forEach((it, i) => {
  const col = i % 2, row = Math.floor(i / 2);
  const x = 0.7 + col * 6.1, y = 1.95 + row * 2.2; card(s, x, y, 5.75, 1.95);
  s.addText(String(i + 1), { x: x + 0.3, y: y + 0.55, w: 0.8, h: 0.8, isTextBox: true, align: "center", valign: "middle", fontFace: HEAD, fontSize: 30, bold: true, color: ACC, margin: 0 });
  s.addText(it[0], { x: x + 1.2, y: y + 0.28, w: 4.3, h: 0.5, isTextBox: true, fontFace: HEAD, fontSize: 19, bold: true, color: INK });
  s.addText(it[1], { x: x + 1.2, y: y + 0.82, w: 4.3, h: 0.95, isTextBox: true, fontFace: BODY, fontSize: 14, color: SUB, lineSpacingMultiple: 1.1 });
});
s.addNotes("The problem: too many papers, reading takes weeks, gaps are hard to find, and normal chatbots make things up and cannot read your own papers.");

// ===================================================================== 3 PRODUCT / VALUE
s = slide(WHITE);
title(s, "Our product", "What PaperPilot does");
s.addShape(p.ShapeType.roundRect, { x: 0.7, y: 1.75, w: 11.9, h: 1.3, rectRadius: 0.1, fill: { color: PRI } });
s.addText([{ text: "We help ", options: { color: "CFE0EC" } }, { text: "students and junior researchers ", options: { color: WHITE, bold: true } },
  { text: "to ", options: { color: "CFE0EC" } }, { text: "finish a literature review faster ", options: { color: WHITE, bold: true } },
  { text: "by ", options: { color: "CFE0EC" } }, { text: "reading their papers, answering with citations, and finding research gaps.", options: { color: WHITE, bold: true } }],
  { x: 1.0, y: 1.9, w: 11.3, h: 1.0, isTextBox: true, valign: "middle", fontFace: HEAD, fontSize: 21, lineSpacingMultiple: 1.1 });
s.addText("Value proposition", { x: 0.7, y: 1.5, w: 6, h: 0.3, isTextBox: true, fontFace: BODY, fontSize: 11, bold: true, color: SUB, charSpacing: 1 });
const feats = [
  ["Chat with your papers", "Ask anything and get an answer grounded in your papers, with citations you can click."],
  ["Summaries & comparison", "Automatic summary of each paper and a side-by-side comparison table."],
  ["Research-gap finder", "A ranked list of open problems, each with a confidence level."],
];
s.addText("Up to 3 key features", { x: 0.7, y: 3.35, w: 6, h: 0.35, isTextBox: true, fontFace: BODY, fontSize: 11, bold: true, color: SUB, charSpacing: 1 });
feats.forEach((f, i) => {
  const x = 0.7 + i * 4.08; card(s, x, 3.75, 3.85, 2.5);
  s.addText(String(i + 1), { x: x + 0.3, y: 3.95, w: 0.9, h: 0.6, isTextBox: true, fontFace: HEAD, fontSize: 26, bold: true, color: ACC });
  s.addText(f[0], { x: x + 0.3, y: 4.55, w: 3.3, h: 0.6, isTextBox: true, fontFace: HEAD, fontSize: 17, bold: true, color: INK });
  s.addText(f[1], { x: x + 0.3, y: 5.15, w: 3.3, h: 1.0, isTextBox: true, fontFace: BODY, fontSize: 13, color: SUB, lineSpacingMultiple: 1.12 });
});
s.addNotes("Our value proposition: we help students finish a literature review faster by reading their papers, answering with citations, and finding gaps. Three key features: chat with your papers, automatic summaries and comparison, and a research-gap finder.");

// ===================================================================== 4 PERSONA + AI CHOICE
s = slide(WHITE);
title(s, "User & AI", "Who it is for, and which AI we use");
card(s, 0.7, 1.75, 5.75, 4.5);
s.addText("Meet Nadia", { x: 1.0, y: 1.95, w: 5.2, h: 0.5, isTextBox: true, fontFace: HEAD, fontSize: 20, bold: true, color: PRI });
s.addText([
  { text: "Who — ", options: { bold: true } }, { text: "22, final-year student writing her thesis.\n", options: {} },
  { text: "Habits — ", options: { bold: true } }, { text: "reads on a laptop, short on time.\n", options: {} },
  { text: "Frustrations — ", options: { bold: true } }, { text: "too many papers, easy to miss key points.\n", options: {} },
  { text: "Goal — ", options: { bold: true } }, { text: "a clear, correct literature review, fast.", options: {} },
], { x: 1.0, y: 2.55, w: 5.2, h: 3.4, isTextBox: true, fontFace: BODY, fontSize: 15, color: INK, lineSpacingMultiple: 1.35 });

s.addText("Which AI fits, and why", { x: 6.85, y: 1.85, w: 5.7, h: 0.4, isTextBox: true, fontFace: HEAD, fontSize: 18, bold: true, color: INK });
s.addText([{ text: "RAG + multi-agent LLM.  ", options: { bold: true, color: PRI } },
  { text: "RAG (Retrieval-Augmented Generation) makes the AI answer from the user's own papers, not from memory — so answers are grounded and cite sources. Several small agents handle the steps: summarise, compare, find gaps.", options: { color: INK } }],
  { x: 6.85, y: 2.3, w: 5.7, h: 1.8, isTextBox: true, fontFace: BODY, fontSize: 14.5, lineSpacingMultiple: 1.2 });
s.addText("Two limitations of this AI", { x: 6.85, y: 4.35, w: 5.7, h: 0.4, isTextBox: true, fontFace: HEAD, fontSize: 15, bold: true, color: AMBER });
s.addText([
  { text: "It can still be wrong (~58% fully correct) — the user must verify.", options: { bullet: true, breakLine: true } },
  { text: "It depends on retrieval: if the right passage is not found, the answer is wrong; and it is weak at refusing out-of-scope questions.", options: { bullet: true } },
], { x: 6.85, y: 4.75, w: 5.7, h: 1.5, isTextBox: true, fontFace: BODY, fontSize: 13.5, color: INK, paraSpaceAfter: 6, lineSpacingMultiple: 1.1 });
s.addNotes("Our user is Nadia, a final-year student writing her thesis. The AI we use is RAG plus multi-agent: RAG makes it answer from her own papers with citations, and small agents handle summarise, compare, and gaps. Two limits: it can still be wrong, so she must verify; and it depends on retrieval and is weak at refusing off-topic questions.");

// ===================================================================== 5 PROMPT SYSTEM
s = slide(WHITE);
title(s, "Prompt system", "How we control the AI with prompts");
s.addText([
  { text: "Every agent uses two prompts. ", options: { bold: true, color: INK } },
  { text: "A system prompt sets the role and the grounding rules, and a task prompt carries the retrieved text and asks for a clear, structured answer.", options: { color: SUB } },
], { x: 0.7, y: 1.7, w: 11.9, h: 0.8, isTextBox: true, fontFace: BODY, fontSize: 16, lineSpacingMultiple: 1.15 });
card(s, 0.7, 2.65, 5.75, 3.6);
s.addText("System prompt (the rules)", { x: 1.0, y: 2.85, w: 5.2, h: 0.4, isTextBox: true, fontFace: HEAD, fontSize: 16, bold: true, color: PRI });
s.addText([
  { text: "You are a research assistant.", options: { breakLine: true } },
  { text: "Use ONLY the passages provided.", options: { bullet: true, breakLine: true } },
  { text: "Cite the source of every fact.", options: { bullet: true, breakLine: true } },
  { text: "Do not invent facts or references.", options: { bullet: true, breakLine: true } },
  { text: "If the answer is not in the papers, say so.", options: { bullet: true } },
], { x: 1.0, y: 3.35, w: 5.2, h: 2.8, isTextBox: true, fontFace: BODY, fontSize: 14, color: INK, paraSpaceAfter: 6, lineSpacingMultiple: 1.1 });
card(s, 6.85, 2.65, 5.75, 3.6, TINT);
s.addText("Task prompt (the job)", { x: 7.15, y: 2.85, w: 5.2, h: 0.4, isTextBox: true, fontFace: HEAD, fontSize: 16, bold: true, color: PRI });
s.addText([
  { text: "Here are the retrieved passages: [ … ]", options: { breakLine: true } },
  { text: "Question: Who are the authors of PaperQA?", options: { breakLine: true } },
  { text: "Answer using the passages and cite them [1], [2].", options: {} },
], { x: 7.15, y: 3.35, w: 5.2, h: 1.6, isTextBox: true, fontFace: "Consolas", fontSize: 13, color: INK, lineSpacingMultiple: 1.2 });
s.addText("Each task has its own template: summary fields, a comparison table, or gap fields — so the output is always structured.",
  { x: 7.15, y: 5.1, w: 5.2, h: 1.0, isTextBox: true, fontFace: BODY, fontSize: 13, italic: true, color: SUB, lineSpacingMultiple: 1.15 });
s.addNotes("We control the AI with prompts. A system prompt sets the rules — use only the given passages, cite sources, never invent. A task prompt gives the passages and the question and asks for a structured answer. This grounding is how we stop the AI from making things up.");

// ===================================================================== 6 USER JOURNEY
s = slide(WHITE);
title(s, "User journey", "Without AI  vs  With AI");
// legend
[["Human", HUMAN], ["AI", AI], ["Both", BOTH]].forEach((l, i) => {
  const x = 8.4 + i * 1.45;
  s.addShape(p.ShapeType.roundRect, { x, y: 0.9, w: 0.3, h: 0.3, rectRadius: 0.06, fill: { color: l[1] } });
  s.addText(l[0], { x: x + 0.35, y: 0.88, w: 1.0, h: 0.34, isTextBox: true, valign: "middle", fontFace: BODY, fontSize: 12, bold: true, color: INK, margin: 0 });
});
s.addText("WITHOUT AI  —  days to weeks", { x: 0.7, y: 1.65, w: 5.8, h: 0.35, isTextBox: true, fontFace: HEAD, fontSize: 14, bold: true, color: SUB });
s.addText("WITH PAPERPILOT  —  minutes + a quick check", { x: 6.85, y: 1.65, w: 5.8, h: 0.35, isTextBox: true, fontFace: HEAD, fontSize: 14, bold: true, color: PRI });
const left = [["Search & download papers", HUMAN], ["Read every paper", HUMAN], ["Summarise & compare by hand", HUMAN], ["Find gaps & write review", HUMAN]];
const right = [["Upload papers", HUMAN], ["AI reads & indexes them", AI], ["Ask questions / click actions", HUMAN], ["AI summarises, compares, finds gaps", AI], ["Check answers against sources", HUMAN], ["Edit & finalise the review", BOTH]];
function journey(items, x) {
  const h = 0.62, gap = 0.12, y0 = 2.1;
  items.forEach((it, i) => {
    const y = y0 + i * (h + gap), check = it[0].startsWith("Check");
    s.addShape(p.ShapeType.roundRect, { x, y, w: 5.0, h, rectRadius: 0.07, fill: { color: check ? "FCEFD6" : TINT }, line: { color: check ? AMBER : RULE, width: check ? 1.5 : 1 } });
    s.addText((check ? "\u2714 " : "") + it[0], { x: x + 0.15, y, w: 3.7, h, isTextBox: true, valign: "middle", fontFace: BODY, fontSize: 13, bold: check, color: INK, margin: 0 });
    tag(s, x + 3.95, y + (h - 0.32) / 2, it[1] === HUMAN ? "Human" : it[1] === AI ? "AI" : "Both", it[1]);
  });
}
journey(left, 0.7);
journey(right, 6.85);
s.addText("One human check before the result is used \u2191", { x: 6.85, y: 6.95, w: 5.6, h: 0.35, isTextBox: true, fontFace: BODY, fontSize: 11.5, italic: true, color: AMBER });
s.addNotes("Without AI, every step is done by the human and it takes days to weeks. With PaperPilot, the AI does the heavy reading and analysis, but there is always a human check: the user checks the answers against the sources before using them, then finalises the review together with the AI.");

// ===================================================================== 7 DATA MANAGEMENT
s = slide(WHITE);
title(s, "Data management", "What data we use — and how we protect it");
card(s, 0.7, 1.75, 3.85, 4.5);
s.addText("Data we use", { x: 1.0, y: 1.95, w: 3.3, h: 0.4, isTextBox: true, fontFace: HEAD, fontSize: 16, bold: true, color: PRI });
s.addText([
  { text: "The papers you upload (PDF text).", options: { bullet: true, breakLine: true } },
  { text: "Your account email + hashed password.", options: { bullet: true, breakLine: true } },
  { text: "Your chat history per project.", options: { bullet: true, breakLine: true } },
  { text: "Optional: your own AI key (BYOK).", options: { bullet: true } },
], { x: 1.0, y: 2.45, w: 3.35, h: 3.6, isTextBox: true, fontFace: BODY, fontSize: 13.5, color: INK, paraSpaceAfter: 8, lineSpacingMultiple: 1.1 });
card(s, 4.75, 1.75, 3.85, 4.5, "FCEFD6");
s.addText("Never enter", { x: 5.05, y: 1.95, w: 3.3, h: 0.4, isTextBox: true, fontFace: HEAD, fontSize: 16, bold: true, color: AMBER });
s.addText([
  { text: "Passwords for other services.", options: { bullet: true, breakLine: true } },
  { text: "Bank or card numbers, ID numbers.", options: { bullet: true, breakLine: true } },
  { text: "Patients' or others' personal data.", options: { bullet: true, breakLine: true } },
  { text: "Confidential papers you cannot share.", options: { bullet: true } },
], { x: 5.05, y: 2.45, w: 3.35, h: 3.6, isTextBox: true, fontFace: BODY, fontSize: 13.5, color: INK, paraSpaceAfter: 8, lineSpacingMultiple: 1.1 });
card(s, 8.8, 1.75, 3.8, 4.5);
s.addText("How we protect it (PDPA)", { x: 9.1, y: 1.95, w: 3.3, h: 0.4, isTextBox: true, fontFace: HEAD, fontSize: 15, bold: true, color: PRI });
s.addText([
  { text: "Local-model option: papers never leave your computer.", options: { bullet: true, breakLine: true } },
  { text: "Collect the minimum — only email + papers.", options: { bullet: true, breakLine: true } },
  { text: "Data is separated per user and project.", options: { bullet: true, breakLine: true } },
  { text: "Delete a project and its data anytime.", options: { bullet: true, breakLine: true } },
  { text: "Your AI key is stored for your use only.", options: { bullet: true } },
], { x: 9.1, y: 2.45, w: 3.3, h: 3.7, isTextBox: true, fontFace: BODY, fontSize: 12.5, color: INK, paraSpaceAfter: 6, lineSpacingMultiple: 1.08 });
s.addNotes("Data: the papers you upload, your email and hashed password, chat history, and optionally your own AI key. Users must never enter other passwords, bank or ID numbers, other people's personal data, or confidential papers. We follow PDPA: a local-model option keeps papers on your computer, we collect the minimum, data is separated per user, and you can delete it anytime.");

// ===================================================================== 8 ETHICS 1 — STAKEHOLDERS
s = slide(WHITE);
title(s, "Ethics (1)", "Who benefits, and who could be harmed");
table(s, [
  ["Stakeholder", "How they benefit", "How they could be harmed"],
  ["Students / researchers", "Faster, clearer literature reviews", "Over-rely on it; wrong facts enter their thesis"],
  ["Universities", "More productive students", "Academic integrity if misused to auto-write"],
  ["Paper authors", "More readers and citations", "Their work summarised wrongly"],
  ["Science / the public", "Knowledge spreads faster", "Errors spread if output is not checked"],
], 0.7, 1.9, 11.9, [3.2, 4.35, 4.35]);
s.addText("Our domain (learning & research) is medium-risk — so our safeguards focus on accuracy and academic integrity.",
  { x: 0.7, y: 5.6, w: 11.9, h: 0.5, isTextBox: true, fontFace: BODY, fontSize: 14, italic: true, color: SUB });
s.addNotes("Who benefits and who could be harmed: students get faster reviews but could over-rely on it; universities gain productivity but face integrity risks; authors get more readers but could be summarised wrongly; science spreads faster but errors can spread if output is not checked.");

// ===================================================================== 9 ETHICS 2 — PRINCIPLES + RESPONSIBILITY
s = slide(WHITE);
title(s, "Ethics (2)", "Risks, safeguards, and responsibility");
table(s, [
  ["Ethical principle", "Severity (1–5)", "Our safeguard"],
  ["Accuracy (no misinformation)", "4", "Grounding + citations; \"verify before use\""],
  ["Academic integrity", "4", "A helper, not an auto-writer; cite the tool"],
  ["Privacy (PDPA)", "3", "Local model; minimal data; per-user separation"],
  ["Fairness / bias", "2", "Note English/field bias; user keeps judgement"],
  ["Transparency", "2", "Every answer shows its sources"],
], 0.7, 1.85, 11.9, [4.2, 2.2, 5.5]);
s.addShape(p.ShapeType.roundRect, { x: 0.7, y: 5.45, w: 11.9, h: 1.3, rectRadius: 0.08, fill: { color: PRI } });
s.addText([{ text: "Who is responsible when the AI is wrong?   ", options: { bold: true, color: WHITE } },
  { text: "The user stays responsible for what they submit — the product is a decision-support helper, not an autonomous author. We make this clear in the app and keep a human check in every journey. Our team is responsible for the safeguards working as described.", options: { color: "D6E6F0" } }],
  { x: 1.0, y: 5.55, w: 11.3, h: 1.1, isTextBox: true, valign: "middle", fontFace: BODY, fontSize: 13.5, lineSpacingMultiple: 1.12 });
s.addNotes("Our biggest risks are accuracy and academic integrity, both severity 4. Safeguards: grounding with citations, a verify-before-use rule, and framing it as a helper not an auto-writer. Responsibility: the user stays responsible for what they submit; we keep a human check in every flow, and our team is responsible for the safeguards.");

// ===================================================================== 10 IP
s = slide(WHITE);
title(s, "Intellectual property", "Who owns what");
card(s, 0.7, 1.9, 5.8, 4.2);
s.addText("Who owns the outputs?", { x: 1.0, y: 2.1, w: 5.2, h: 0.4, isTextBox: true, fontFace: HEAD, fontSize: 17, bold: true, color: PRI });
s.addText([
  { text: "The user owns the summaries, tables and report they create from their own papers and effort.", options: { bullet: true, breakLine: true } },
  { text: "The original papers' copyright still belongs to their authors/publishers — users must have the right to use them and must not re-share them.", options: { bullet: true, breakLine: true } },
  { text: "AI-written text should be checked and edited by the human, and the original papers must be cited.", options: { bullet: true } },
], { x: 1.0, y: 2.6, w: 5.2, h: 3.4, isTextBox: true, fontFace: BODY, fontSize: 14, color: INK, paraSpaceAfter: 9, lineSpacingMultiple: 1.12 });
card(s, 6.75, 1.9, 5.85, 4.2, TINT);
s.addText("What the AI tools' terms say", { x: 7.05, y: 2.1, w: 5.3, h: 0.4, isTextBox: true, fontFace: HEAD, fontSize: 17, bold: true, color: PRI });
s.addText([
  { text: "Local model (Ollama / Qwen) — open licence; outputs are yours and nothing leaves your computer.", options: { bullet: true, breakLine: true } },
  { text: "Cloud models (Gemini / OpenAI, your own key) — you usually own the outputs, but must follow their usage policies; choose no-training settings.", options: { bullet: true, breakLine: true } },
  { text: "AI-generated text may not be copyrightable on its own — human editing and citation matter.", options: { bullet: true } },
], { x: 7.05, y: 2.6, w: 5.3, h: 3.4, isTextBox: true, fontFace: BODY, fontSize: 13.5, color: INK, paraSpaceAfter: 8, lineSpacingMultiple: 1.12 });
s.addNotes("Intellectual property: the user owns the summaries and report they create, but the original papers' copyright stays with the authors, so users must have the right to use them. For tools: the local model is open and keeps data private; cloud models under your own key usually give you the outputs but have usage policies. AI text should be edited by the human and the papers cited.");

// ===================================================================== 11 PROTOTYPE + TESTING
s = slide(WHITE);
title(s, "Prototype & testing", "A working product — and real evidence");
s.addImage({ path: DIAG + "02-user-workflow-color.png", x: 0.7, y: 1.8, w: 5.3, h: 4.85 });
s.addText("It already works end-to-end", { x: 6.4, y: 1.85, w: 6.2, h: 0.4, isTextBox: true, fontFace: HEAD, fontSize: 17, bold: true, color: INK });
s.addText("A web app: upload papers, chat, compare, see gaps, export a report — running on a free local AI model.",
  { x: 6.4, y: 2.3, w: 6.2, h: 0.8, isTextBox: true, fontFace: BODY, fontSize: 14, color: SUB, lineSpacingMultiple: 1.15 });
const kpis = [["0.80", "finds the right paper (Recall@5)"], ["0.88", "answers stay true to sources"], ["0.60", "with AI vs 0.04 without"]];
kpis.forEach((k, i) => {
  const y = 3.25 + i * 0.95;
  s.addText(k[0], { x: 6.4, y, w: 1.6, h: 0.8, isTextBox: true, fontFace: HEAD, fontSize: 32, bold: true, color: ACC });
  s.addText(k[1], { x: 8.1, y: y + 0.12, w: 4.5, h: 0.6, isTextBox: true, valign: "middle", fontFace: BODY, fontSize: 14, color: INK });
});
s.addText([{ text: "How we test it:  ", options: { bold: true, color: PRI } },
  { text: "a benchmark of 15 papers and 45 questions (accuracy + faithfulness), plus a planned study with 2–3 students using a usability (SUS) survey.", options: { color: INK } }],
  { x: 6.4, y: 6.15, w: 6.2, h: 0.8, isTextBox: true, fontFace: BODY, fontSize: 13, lineSpacingMultiple: 1.12 });
s.addNotes("Our prototype already works end to end as a web app on a free local model. And we tested it: it finds the right paper 80% of the time, 88% of answers stay true to the sources, and with the papers it scores 0.60 versus 0.04 without. We test with a 15-paper, 45-question benchmark and a planned student usability study.");

// ===================================================================== 12 SUMMARY TABLE
s = slide(WHITE);
title(s, "One-page summary", "PaperPilot at a glance");
table(s, [
  ["Field", "Your answer"],
  ["Group no., members & roles", "Group __ — [names & roles]"],
  ["Product name & domain", "PaperPilot — Learning & Research"],
  ["Problem (one sentence)", "Literature reviews take weeks because there are too many papers to read and compare."],
  ["Target user", "Final-year and Master's students and junior researchers."],
  ["Value proposition", "We help students finish a review faster by reading papers, answering with citations, and finding gaps."],
  ["Up to 3 key features", "Grounded chat with citations · summaries + comparison · research-gap finder."],
  ["AI tool(s) for the prototype", "RAG + multi-agent LLM (local qwen2.5 / BYOK cloud) · MiniLM embeddings · ChromaDB · LangGraph."],
  ["Data the product needs", "Uploaded papers, account email, chat history; optional own AI key."],
  ["Biggest ethics / safety risk", "Wrong or made-up info being trusted in academic work."],
  ["How you will test it", "Benchmark (15 papers, 45 Q) + planned student usability study (SUS)."],
], 0.7, 1.75, 11.9, [3.4, 8.5]);
s.addNotes("Here is PaperPilot on one page: the product, the problem, the user, the value, the features, the AI tools, the data, the biggest risk, and how we test it. Fill in your group number and names.");

// ===================================================================== 13 CLOSE
s = slide(PRI);
s.addText("In one line", { x: 0.8, y: 1.6, w: 10, h: 0.4, isTextBox: true, fontFace: BODY, fontSize: 14, bold: true, color: ACC, charSpacing: 2 });
s.addText("PaperPilot turns weeks of reading into minutes — grounded in your papers, with a human always in control.",
  { x: 0.8, y: 2.1, w: 11.4, h: 2.0, isTextBox: true, fontFace: HEAD, fontSize: 30, bold: true, color: WHITE, lineSpacingMultiple: 1.12 });
s.addText("Thank you!   Questions?", { x: 0.8, y: 4.5, w: 11, h: 0.7, isTextBox: true, fontFace: HEAD, fontSize: 28, bold: true, color: ACC });
s.addText("Group __ · [Your names]", { x: 0.8, y: 6.4, w: 11.5, h: 0.4, isTextBox: true, fontFace: BODY, fontSize: 13, color: "CFE0EC" });
s.addNotes("In one line: PaperPilot turns weeks of reading into minutes, grounded in your papers, with a human always in control. Thank you — we are happy to take questions.");

p.writeFile({ fileName: "C:/Users/kyawt/Desktop/AI_Product_Pitch_PaperPilot.pptx" }).then(f => console.log("WROTE", f));
