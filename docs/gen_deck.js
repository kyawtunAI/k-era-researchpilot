const pptxgen = require("pptxgenjs");
const p = new pptxgen();
p.layout = "LAYOUT_WIDE"; // 13.3 x 7.5
const W = 13.33, H = 7.5;

// ---- palette ----
const NAVY = "12303F";   // deep teal-navy (dominant)
const TEAL = "0B7A8C";   // primary accent
const MINT = "17B0A0";   // secondary accent
const LIGHT = "EEF4F5";  // light tint bg for cards
const WHITE = "FFFFFF";
const INK = "1C2B33";    // body text on light
const GRAY = "5F7079";   // muted
const HEAD = "Cambria";
const BODY = "Calibri";

const notes = {};
function slide(bg) { const s = p.addSlide(); s.background = { color: bg || WHITE }; return s; }

// kicker + title used on light content slides
function heading(s, kicker, title, color) {
  s.addText(kicker.toUpperCase(), { x: 0.7, y: 0.5, w: 11.9, h: 0.3, isTextBox: true,
    fontFace: BODY, fontSize: 13, bold: true, color: TEAL, charSpacing: 2 });
  s.addText(title, { x: 0.7, y: 0.78, w: 11.9, h: 0.75, isTextBox: true,
    fontFace: HEAD, fontSize: 34, bold: true, color: color || NAVY });
}

// small numbered circle
function numCircle(s, x, y, n, d, fill) {
  s.addShape(p.ShapeType.ellipse, { x, y, w: d, h: d, fill: { color: fill || TEAL } });
  s.addText(String(n), { x, y, w: d, h: d, isTextBox: true, align: "center", valign: "middle",
    fontFace: HEAD, fontSize: 20, bold: true, color: WHITE, margin: 0 });
}

// =====================================================================
// SLIDE 1 — Title (dark)
// =====================================================================
let s = slide(NAVY);
// decorative circles
s.addShape(p.ShapeType.ellipse, { x: 11.2, y: -1.4, w: 3.6, h: 3.6, fill: { color: TEAL, transparency: 55 } });
s.addShape(p.ShapeType.ellipse, { x: 12.2, y: 5.0, w: 2.8, h: 2.8, fill: { color: MINT, transparency: 60 } });
s.addText("FINAL-YEAR PROJECT", { x: 0.8, y: 1.5, w: 10, h: 0.4, isTextBox: true,
  fontFace: BODY, fontSize: 15, bold: true, color: MINT, charSpacing: 3 });
s.addText("AI Research Assistant", { x: 0.8, y: 1.95, w: 11.5, h: 1.1, isTextBox: true,
  fontFace: HEAD, fontSize: 54, bold: true, color: WHITE });
s.addText("A team of AI agents that reads research papers, answers your\nquestions, and finds the gaps worth studying next.", {
  x: 0.8, y: 3.15, w: 10.5, h: 1.0, isTextBox: true, fontFace: BODY, fontSize: 20, color: "CFE0E4", lineSpacingMultiple: 1.1 });
s.addText([
  { text: "Multi-Agent RAG", options: { color: WHITE, bold: true } },
  { text: "  ·  for Literature Review & Research Gap Identification", options: { color: "9FB6BD" } },
], { x: 0.8, y: 4.45, w: 11.5, h: 0.4, isTextBox: true, fontFace: BODY, fontSize: 16 });
s.addText("Kyaw Tun   ·   Apicha Deearom   ·   Karn Yongsiriwit", { x: 0.8, y: 6.25, w: 11.5, h: 0.4, isTextBox: true,
  fontFace: BODY, fontSize: 14, color: "9FB6BD" });
s.addText("College of Digital Innovation Technology, Rangsit University", { x: 0.8, y: 6.6, w: 11.5, h: 0.4, isTextBox: true,
  fontFace: BODY, fontSize: 12, color: "6E878F" });
s.addNotes("Introduce the project in one line: it's an AI tool that helps you do a literature review faster. Instead of one big AI, we use a team of small AI 'agents', each with one job.");

// =====================================================================
// SLIDE 2 — The Problem
// =====================================================================
s = slide(WHITE);
heading(s, "Why we built it", "Research reading is slow and overwhelming");
const probs = [
  ["Too many papers", "Hundreds of new papers appear every week. Nobody can read them all."],
  ["Reading takes weeks", "Understanding and summarising each paper by hand is very slow work."],
  ["Gaps are hard to spot", "Finding what has NOT been studied yet is the hardest part of research."],
];
probs.forEach((it, i) => {
  const y = 1.95 + i * 1.55;
  s.addShape(p.ShapeType.roundRect, { x: 0.7, y, w: 7.3, h: 1.35, rectRadius: 0.1, fill: { color: LIGHT } });
  numCircle(s, 0.95, y + 0.32, i + 1, 0.7);
  s.addText(it[0], { x: 1.85, y: y + 0.18, w: 6.0, h: 0.4, isTextBox: true, fontFace: HEAD, fontSize: 19, bold: true, color: NAVY });
  s.addText(it[1], { x: 1.85, y: y + 0.6, w: 6.0, h: 0.6, isTextBox: true, fontFace: BODY, fontSize: 14, color: GRAY });
});
// right stat panel
s.addShape(p.ShapeType.roundRect, { x: 8.5, y: 1.95, w: 4.1, h: 4.55, rectRadius: 0.12, fill: { color: NAVY } });
s.addText("The core problem", { x: 8.8, y: 2.25, w: 3.5, h: 0.4, isTextBox: true, fontFace: BODY, fontSize: 14, bold: true, color: MINT });
s.addText("weeks", { x: 8.7, y: 3.0, w: 3.7, h: 1.0, isTextBox: true, align: "center", fontFace: HEAD, fontSize: 60, bold: true, color: WHITE });
s.addText("of manual reading just to\nstart one literature review", { x: 8.7, y: 4.15, w: 3.7, h: 0.9, isTextBox: true,
  align: "center", fontFace: BODY, fontSize: 15, color: "CFE0E4" });
s.addText("Our goal: turn weeks into minutes.", { x: 8.7, y: 5.5, w: 3.7, h: 0.7, isTextBox: true, align: "center",
  fontFace: BODY, fontSize: 14, italic: true, color: "9FB6BD" });
s.addNotes("Ask the students: how long would it take to read 15 papers and compare them? That pain is exactly what this project attacks.");

// =====================================================================
// SLIDE 3 — The idea (dark, one big sentence)
// =====================================================================
s = slide(NAVY);
s.addText("THE IDEA", { x: 0.8, y: 1.5, w: 10, h: 0.4, isTextBox: true, fontFace: BODY, fontSize: 15, bold: true, color: MINT, charSpacing: 3 });
s.addText([
  { text: "Give students an ", options: { color: WHITE } },
  { text: "AI teammate", options: { color: MINT, bold: true } },
  { text: " that ", options: { color: WHITE } },
  { text: "reads your papers for you", options: { color: MINT, bold: true } },
  { text: " — and only answers using what those papers actually say.", options: { color: WHITE } },
], { x: 0.8, y: 2.1, w: 11.6, h: 2.6, isTextBox: true, fontFace: HEAD, fontSize: 40, bold: true, lineSpacingMultiple: 1.12 });
s.addText("You upload PDFs → you ask questions → you get answers with citations you can trust.", {
  x: 0.8, y: 5.2, w: 11.6, h: 0.6, isTextBox: true, fontFace: BODY, fontSize: 18, color: "CFE0E4" });
s.addNotes("This is the one-sentence summary. Emphasise 'only answers using the papers' — that's what makes it trustworthy and different from just chatting with ChatGPT.");

// =====================================================================
// SLIDE 4 — What is RAG (analogy)
// =====================================================================
s = slide(WHITE);
heading(s, "Key concept 1", "What is RAG?  (the open-book exam)");
s.addText("RAG = Retrieval-Augmented Generation", { x: 0.7, y: 1.75, w: 11.9, h: 0.4, isTextBox: true,
  fontFace: BODY, fontSize: 16, bold: true, color: TEAL });
// two comparison cards
const cmp = [
  ["FFE6E6", "C0392B", "Closed book", "A normal chatbot answers from memory. It can sound confident but make facts up (\u201challucinate\u201d).", "\u2717"],
  [LIGHT, TEAL, "Open book (RAG)", "Our system first FINDS the right passages from your papers, then answers using them. Fewer mistakes, real citations.", "\u2713"],
];
cmp.forEach((c, i) => {
  const x = 0.7 + i * 6.15;
  s.addShape(p.ShapeType.roundRect, { x, y: 2.35, w: 5.75, h: 3.7, rectRadius: 0.12, fill: { color: c[0] } });
  s.addShape(p.ShapeType.ellipse, { x: x + 0.35, y: 2.7, w: 0.9, h: 0.9, fill: { color: c[1] } });
  s.addText(c[4], { x: x + 0.35, y: 2.7, w: 0.9, h: 0.9, isTextBox: true, align: "center", valign: "middle",
    fontFace: BODY, fontSize: 30, bold: true, color: WHITE, margin: 0 });
  s.addText(c[2], { x: x + 1.45, y: 2.85, w: 4.0, h: 0.6, isTextBox: true, fontFace: HEAD, fontSize: 22, bold: true, color: NAVY });
  s.addText(c[3], { x: x + 0.4, y: 3.85, w: 5.0, h: 1.9, isTextBox: true, fontFace: BODY, fontSize: 16, color: INK, lineSpacingMultiple: 1.15 });
});
s.addText("In short: the AI looks things up before it speaks.", { x: 0.7, y: 6.25, w: 11.9, h: 0.5, isTextBox: true,
  align: "center", fontFace: BODY, fontSize: 16, italic: true, color: GRAY });
s.addNotes("Analogy: closed-book exam = guessing from memory; open-book exam = checking the textbook first. RAG is the open-book version, so answers stay grounded in the real papers.");

// =====================================================================
// SLIDE 5 — What is Multi-Agent
// =====================================================================
s = slide(WHITE);
heading(s, "Key concept 2", "What is a Multi-Agent system?");
s.addText([
  { text: "Instead of ", options: {} },
  { text: "one AI doing everything", options: { bold: true, color: NAVY } },
  { text: ", we use a ", options: {} },
  { text: "team of small AI specialists", options: { bold: true, color: TEAL } },
  { text: " — each with a single, clear job. Just like a group project where every member owns one task.", options: {} },
], { x: 0.7, y: 1.8, w: 11.9, h: 1.2, isTextBox: true, fontFace: BODY, fontSize: 20, color: INK, lineSpacingMultiple: 1.15 });
// two little illustrations
s.addShape(p.ShapeType.roundRect, { x: 0.7, y: 3.3, w: 5.75, h: 3.0, rectRadius: 0.12, fill: { color: LIGHT } });
s.addText("One big AI", { x: 0.7, y: 3.55, w: 5.75, h: 0.4, isTextBox: true, align: "center", fontFace: HEAD, fontSize: 18, bold: true, color: GRAY });
s.addShape(p.ShapeType.ellipse, { x: 2.85, y: 4.15, w: 1.45, h: 1.45, fill: { color: GRAY } });
s.addText("does\neverything", { x: 2.85, y: 4.15, w: 1.45, h: 1.45, isTextBox: true, align: "center", valign: "middle", fontFace: BODY, fontSize: 12, color: WHITE, margin: 0 });

s.addShape(p.ShapeType.roundRect, { x: 6.85, y: 3.3, w: 5.75, h: 3.0, rectRadius: 0.12, fill: { color: NAVY } });
s.addText("A team of specialists", { x: 6.85, y: 3.55, w: 5.75, h: 0.4, isTextBox: true, align: "center", fontFace: HEAD, fontSize: 18, bold: true, color: MINT });
const dots = ["Find", "Sum", "Cmp", "Gap", "Rep"];
dots.forEach((d, i) => {
  const x = 7.15 + i * 1.05;
  s.addShape(p.ShapeType.ellipse, { x, y: 4.5, w: 0.85, h: 0.85, fill: { color: i % 2 ? MINT : TEAL } });
  s.addText(d, { x, y: 4.5, w: 0.85, h: 0.85, isTextBox: true, align: "center", valign: "middle", fontFace: BODY, fontSize: 11, bold: true, color: WHITE, margin: 0 });
});
s.addText("Smaller jobs = easier to get right, easier to check.", { x: 6.85, y: 5.55, w: 5.75, h: 0.5, isTextBox: true,
  align: "center", fontFace: BODY, fontSize: 13, italic: true, color: "CFE0E4" });
s.addNotes("Compare to a group assignment: one person researches, one writes, one checks. Dividing the work makes each part simpler and more reliable.");

// =====================================================================
// SLIDE 6 — Meet the 5 agents
// =====================================================================
s = slide(WHITE);
heading(s, "The team", "Meet the 5 agents");
const agents = [
  ["1", "Retrieval", "Finds the most relevant passages from your papers."],
  ["2", "Summarise", "Writes a short, clear summary of each paper."],
  ["3", "Compare", "Builds a side-by-side table across papers."],
  ["4", "Gap Detection", "Points out what has not been studied yet."],
  ["5", "Report", "Combines everything into a literature review."],
];
agents.forEach((a, i) => {
  const col = i % 3, row = Math.floor(i / 3);
  const x = 0.7 + col * 4.08, y = 1.95 + row * 2.25;
  s.addShape(p.ShapeType.roundRect, { x, y, w: 3.85, h: 2.05, rectRadius: 0.1, fill: { color: LIGHT } });
  numCircle(s, x + 0.28, y + 0.28, a[0], 0.62, i % 2 ? MINT : TEAL);
  s.addText(a[1], { x: x + 1.05, y: y + 0.32, w: 2.6, h: 0.5, isTextBox: true, fontFace: HEAD, fontSize: 18, bold: true, color: NAVY });
  s.addText(a[2], { x: x + 0.3, y: y + 1.0, w: 3.3, h: 0.9, isTextBox: true, fontFace: BODY, fontSize: 14, color: GRAY, lineSpacingMultiple: 1.1 });
});
// 6th tile = orchestrator note
const x6 = 0.7 + 2 * 4.08, y6 = 1.95 + 1 * 2.25;
s.addShape(p.ShapeType.roundRect, { x: x6, y: y6, w: 3.85, h: 2.05, rectRadius: 0.1, fill: { color: NAVY } });
s.addText("The Orchestrator", { x: x6 + 0.3, y: y6 + 0.3, w: 3.3, h: 0.5, isTextBox: true, fontFace: HEAD, fontSize: 17, bold: true, color: MINT });
s.addText("Decides which agent runs, and in what order, for each request.", { x: x6 + 0.3, y: y6 + 0.9, w: 3.3, h: 1.0, isTextBox: true, fontFace: BODY, fontSize: 13, color: "CFE0E4", lineSpacingMultiple: 1.1 });
s.addNotes("Walk through each agent quickly. The orchestrator (built with LangGraph) is the 'team leader' that calls the right agent at the right time.");

// =====================================================================
// SLIDE 7 — How it works (3 phases)
// =====================================================================
s = slide(WHITE);
heading(s, "How it works", "Three simple steps");
const steps = [
  ["1", "Upload", "Drop in your PDFs. The system reads them, cuts them into small chunks, and stores their 'meaning' in a search index."],
  ["2", "Ask", "Ask a question or press a button (summarise, compare, find gaps). The right agents wake up and get to work."],
  ["3", "Get answers", "Receive grounded answers with citations, a comparison table, a gap list, and an exportable report."],
];
steps.forEach((st, i) => {
  const x = 0.7 + i * 4.15;
  const dark = i === 2;
  s.addShape(p.ShapeType.roundRect, { x, y: 2.1, w: 3.75, h: 3.9, rectRadius: 0.12, fill: { color: dark ? NAVY : LIGHT } });
  numCircle(s, x + 1.35, 2.5, st[0], 1.05, i % 2 ? MINT : TEAL);
  s.addText(st[1], { x: x + 0.3, y: 3.8, w: 3.15, h: 0.5, isTextBox: true, align: "center", fontFace: HEAD, fontSize: 22, bold: true, color: dark ? WHITE : NAVY });
  s.addText(st[2], { x: x + 0.35, y: 4.4, w: 3.05, h: 1.5, isTextBox: true, align: "center", fontFace: BODY, fontSize: 14, color: dark ? "CFE0E4" : GRAY, lineSpacingMultiple: 1.15 });
});
// arrows between
[0, 1].forEach(i => {
  const ax = 4.55 + i * 4.15;
  s.addShape(p.ShapeType.chevron, { x: ax, y: 3.75, w: 0.55, h: 0.55, fill: { color: MINT } });
});
s.addNotes("Keep it to three beats: Upload, Ask, Get answers. Everything technical sits under these three steps.");

// =====================================================================
// SLIDE 8 — What you can do (features)
// =====================================================================
s = slide(WHITE);
heading(s, "For the user", "What the assistant gives you");
const feats = [
  ["Chat with your papers", "Ask anything and get an answer grounded in the sources, with citations."],
  ["Comparison table", "See methods, datasets and results across papers, side by side."],
  ["Research gaps", "A ranked list of open problems, each with a confidence score."],
  ["One-click report", "A full literature review you can export as a PDF."],
];
feats.forEach((f, i) => {
  const col = i % 2, row = Math.floor(i / 2);
  const x = 0.7 + col * 6.1, y = 2.0 + row * 2.2;
  s.addShape(p.ShapeType.roundRect, { x, y, w: 5.75, h: 1.95, rectRadius: 0.1, fill: { color: LIGHT } });
  s.addShape(p.ShapeType.ellipse, { x: x + 0.35, y: y + 0.55, w: 0.85, h: 0.85, fill: { color: i % 2 ? MINT : TEAL } });
  s.addText(String(i + 1), { x: x + 0.35, y: y + 0.55, w: 0.85, h: 0.85, isTextBox: true, align: "center", valign: "middle", fontFace: HEAD, fontSize: 22, bold: true, color: WHITE, margin: 0 });
  s.addText(f[0], { x: x + 1.4, y: y + 0.3, w: 4.1, h: 0.5, isTextBox: true, fontFace: HEAD, fontSize: 19, bold: true, color: NAVY });
  s.addText(f[1], { x: x + 1.4, y: y + 0.82, w: 4.1, h: 0.95, isTextBox: true, fontFace: BODY, fontSize: 14, color: GRAY, lineSpacingMultiple: 1.1 });
});
s.addNotes("These are the four things a student actually sees and uses. Tie each one back to saving time on a literature review.");

// =====================================================================
// SLIDE 9 — Tech stack
// =====================================================================
s = slide(WHITE);
heading(s, "Under the hood", "The building blocks");
const tech = [
  ["React", "The website you click"],
  ["FastAPI", "The Python server"],
  ["LangGraph", "Runs the 5 agents"],
  ["ChromaDB", "Meaning-based search"],
  ["PostgreSQL", "Stores the records"],
  ["Ollama / BYOK", "The language model"],
];
tech.forEach((t, i) => {
  const col = i % 3, row = Math.floor(i / 3);
  const x = 0.7 + col * 4.08, y = 2.0 + row * 2.05;
  s.addShape(p.ShapeType.roundRect, { x, y, w: 3.85, h: 1.8, rectRadius: 0.1, fill: { color: i % 2 ? NAVY : LIGHT } });
  const dark = i % 2 === 1;
  s.addText(t[0], { x: x + 0.35, y: y + 0.4, w: 3.15, h: 0.5, isTextBox: true, fontFace: HEAD, fontSize: 22, bold: true, color: dark ? MINT : TEAL });
  s.addText(t[1], { x: x + 0.35, y: y + 1.0, w: 3.15, h: 0.5, isTextBox: true, fontFace: BODY, fontSize: 14, color: dark ? "CFE0E4" : GRAY });
});
s.addNotes("Don't go deep. One line each: the front-end, the back-end, the agent engine, the two databases (vector + relational), and the model. 'BYOK' = bring your own key: any provider works.");

// =====================================================================
// SLIDE 10 — Results
// =====================================================================
s = slide(WHITE);
heading(s, "Does it work?", "What our evaluation found");
const stats = [
  ["0.80", "Recall@5", "Finds the right paper in the top-5 four out of five times.", TEAL],
  ["0.88", "Faithfulness", "Answers stay true to the sources — very little made up.", MINT],
  ["0.60", "vs 0.04", "With papers vs without: retrieval is what makes it work.", NAVY],
];
stats.forEach((st, i) => {
  const x = 0.7 + i * 4.08;
  s.addShape(p.ShapeType.roundRect, { x, y: 2.0, w: 3.85, h: 4.0, rectRadius: 0.12, fill: { color: LIGHT } });
  s.addText(st[0], { x: x + 0.2, y: 2.45, w: 3.45, h: 1.1, isTextBox: true, align: "center", fontFace: HEAD, fontSize: 58, bold: true, color: st[3] });
  s.addText(st[1], { x: x + 0.2, y: 3.65, w: 3.45, h: 0.5, isTextBox: true, align: "center", fontFace: HEAD, fontSize: 20, bold: true, color: NAVY });
  s.addText(st[2], { x: x + 0.35, y: 4.35, w: 3.15, h: 1.4, isTextBox: true, align: "center", fontFace: BODY, fontSize: 14, color: GRAY, lineSpacingMultiple: 1.15 });
});
s.addText("Biggest lesson: better retrieval = better answers. That is where future work goes next.", {
  x: 0.7, y: 6.35, w: 11.9, h: 0.5, isTextBox: true, align: "center", fontFace: BODY, fontSize: 15, italic: true, color: GRAY });
s.addNotes("Three numbers only. 0.80 = it finds the right source most of the time. 0.88 = it rarely makes things up. 0.60 vs 0.04 = the papers (retrieval) are what make it useful, not the model alone.");

// =====================================================================
// SLIDE 11 — Takeaways (dark)
// =====================================================================
s = slide(NAVY);
s.addShape(p.ShapeType.ellipse, { x: -1.3, y: 5.2, w: 3.6, h: 3.6, fill: { color: TEAL, transparency: 60 } });
s.addText("KEY TAKEAWAYS", { x: 0.8, y: 0.9, w: 10, h: 0.4, isTextBox: true, fontFace: BODY, fontSize: 15, bold: true, color: MINT, charSpacing: 3 });
const takes = [
  ["RAG keeps AI honest", "It answers from your papers, not from guesswork."],
  ["A team beats a soloist", "Five small agents are simpler and more reliable than one big model."],
  ["Retrieval is the key", "Good search is what turns a chatbot into a real research helper."],
];
takes.forEach((t, i) => {
  const y = 1.7 + i * 1.35;
  numCircle(s, 0.9, y, i + 1, 0.75, i % 2 ? MINT : TEAL);
  s.addText(t[0], { x: 1.95, y: y - 0.02, w: 10.4, h: 0.5, isTextBox: true, fontFace: HEAD, fontSize: 24, bold: true, color: WHITE });
  s.addText(t[1], { x: 1.95, y: y + 0.5, w: 10.4, h: 0.5, isTextBox: true, fontFace: BODY, fontSize: 16, color: "CFE0E4" });
});
s.addText("Thank you!  —  Questions?", { x: 0.8, y: 6.15, w: 11.6, h: 0.7, isTextBox: true,
  fontFace: HEAD, fontSize: 28, bold: true, color: MINT });
s.addNotes("Wrap with the three ideas you want juniors to remember: RAG = grounded answers, multi-agent = divide and conquer, retrieval = the heart of the system. Then open for questions.");

p.writeFile({ fileName: "C:/Users/kyawt/Desktop/Research Assistant AI Agent/Research_Assistant_Presentation.pptx" })
  .then(f => console.log("WROTE", f));
