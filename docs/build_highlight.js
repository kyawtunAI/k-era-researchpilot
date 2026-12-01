const fs = require('fs');
const {
  Document, Packer, Paragraph, TextRun, AlignmentType, HeadingLevel,
  Table, TableRow, TableCell, WidthType, BorderStyle, ShadingType,
  ImageRun, SectionType, PageNumber, Footer, ExternalHyperlink, LevelFormat
} = require('docx');

const TNR = "Times New Roman";
const DIAG = "C:/Users/kyawt/Desktop/Research Assistant AI Agent/docs/diagrams/";

// ---- helpers --------------------------------------------------------------
const body = (text, opts = {}) => new Paragraph({
  alignment: AlignmentType.JUSTIFIED,
  spacing: { line: 240, after: 0 },
  indent: { firstLine: 180 },
  children: [new TextRun({ text, font: TNR, size: 20, ...opts })],
});

// section heading: "I. INTRODUCTION" centered-ish, IEEE uses left, small caps
let secNum = 0;
const ROMAN = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
const bodySeg = (segs) => new Paragraph({
  alignment: AlignmentType.JUSTIFIED,
  spacing: { line: 240, after: 0 },
  indent: { firstLine: 180 },
  children: segs.map(s => new TextRun({ text: s.t, font: TNR, size: 20, highlight: s.hl ? "yellow" : undefined })),
});
const heading = (title) => {
  secNum++;
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 200, after: 100 },
    children: [new TextRun({ text: `${ROMAN[secNum]}.  ` , font: TNR, size: 20, allCaps: false }),
               new TextRun({ text: title, font: TNR, size: 20, allCaps: true })],
  });
};
let subLetter;
const resetSub = () => { subLetter = 64; };
const subheading = (title) => {
  subLetter++;
  return new Paragraph({
    spacing: { before: 120, after: 60 },
    children: [new TextRun({ text: `${String.fromCharCode(subLetter)}.  `, font: TNR, size: 20, italics: true }),
               new TextRun({ text: title, font: TNR, size: 20, italics: true })],
  });
};
const figCaption = (n, text) => new Paragraph({
  alignment: AlignmentType.CENTER,
  spacing: { before: 60, after: 160 },
  children: [new TextRun({ text: `Fig. ${n}. `, font: TNR, size: 16 }),
             new TextRun({ text, font: TNR, size: 16 })],
});
// Figures flow inline in the two-column body, sized to the column width so they
// stay legible without forcing full-width section breaks (which leave big gaps).
const COLW_PX = 344; // ~3.5in text column on US Letter with IEEE margins
const figure = (file, n, caption, w = 3180, h) => {
  const data = fs.readFileSync(DIAG + file);
  const ratio = (h || w * 0.66) / w;
  return [
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 80, after: 20 },
      children: [new ImageRun({ type: "png", data,
        transformation: { width: COLW_PX, height: Math.round(COLW_PX * ratio) },
        altText: { title: caption, description: caption, name: `fig${n}` } })] }),
    figCaption(n, caption),
  ];
};
const ref = (n, text) => new Paragraph({
  spacing: { after: 20 }, alignment: AlignmentType.JUSTIFIED,
  indent: { left: 200, hanging: 200 },
  children: [new TextRun({ text: `[${n}]  `, font: TNR, size: 16 }),
             new TextRun({ text, font: TNR, size: 16 })],
});

// ===========================================================================
//  SECTION 1 — full-width title + author block
// ===========================================================================
const titlePara = new Paragraph({
  alignment: AlignmentType.CENTER, spacing: { after: 120 },
  children: [new TextRun({
    text: "Design and Evaluation of a Multi-Agent RAG-Based Research Assistant for Academic Literature Analysis",
    font: TNR, size: 48 })],
});

// Two-author block in side-by-side columns (IEEE style).
const authorCell = (name, dept, org, city, email) => new TableCell({
  width: { size: 3120, type: WidthType.DXA },
  borders: { top:{style:BorderStyle.NONE}, bottom:{style:BorderStyle.NONE}, left:{style:BorderStyle.NONE}, right:{style:BorderStyle.NONE} },
  children: [
    new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: name, font: TNR, size: 20 })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: dept, font: TNR, size: 20, italics: true })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: org, font: TNR, size: 20, italics: true })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: city, font: TNR, size: 20 })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 120 }, children: [new TextRun({ text: email, font: TNR, size: 20 })] }),
  ],
});
const authorBlock = [ new Table({
  alignment: AlignmentType.CENTER,
  width: { size: 9360, type: WidthType.DXA }, columnWidths: [3120, 3120, 3120],
  borders: { top:{style:BorderStyle.NONE}, bottom:{style:BorderStyle.NONE}, left:{style:BorderStyle.NONE}, right:{style:BorderStyle.NONE},
             insideHorizontal:{style:BorderStyle.NONE}, insideVertical:{style:BorderStyle.NONE} },
  rows: [ new TableRow({ children: [
    authorCell("Kyaw Tun", "College of Digital Innovation Technology", "Rangsit University", "Pathum Thani, Thailand", "kyaw.t67@rsu.ac.th"),
    authorCell("Apicha Deearom", "College of Digital Innovation Technology", "Rangsit University", "Pathum Thani, Thailand", "apicha.d@rsu.ac.th"),
    authorCell("Karn Yongsiriwit", "College of Digital Innovation Technology", "Rangsit University", "Pathum Thani, Thailand", "karn.y@rsu.ac.th"),
  ]})],
})];

// ===========================================================================
//  SECTION 2 — two-column body
// ===========================================================================
const abstract = new Paragraph({
  alignment: AlignmentType.JUSTIFIED, spacing: { after: 80 },
  children: [
    new TextRun({ text: "Abstract—", font: TNR, size: 18, bold: true, italics: true }),
    new TextRun({ text: "Scientific papers now appear faster than any researcher can read them. This makes two tasks especially hard: reviewing the literature and finding open problems worth studying. Keyword search returns lists of documents but does not explain or connect them. General chatbots built on large language models (LLMs) help, but they often state facts that are not true and cannot work from a researcher's own set of papers. This paper presents an AI research assistant that joins Retrieval-Augmented Generation (RAG) with a team of cooperating agents to support literature review and research-gap identification. When a user uploads papers, the text is split into short passages and stored as dense vectors in a ChromaDB index. Five agents that handle retrieval, summarisation, comparison, gap detection, and report writing are connected by a LangGraph pipeline, and each agent reasons only over the retrieved text. A PostgreSQL database keeps the users, projects, papers, summaries, gaps, reports, and chat history. The language model is interchangeable: it can run at no cost on a local model through Ollama, or use a key the user provides for a cloud service such as Google Gemini or any OpenAI-compatible service. As a result, the developer pays nothing and each user keeps control of their own data. Through a web interface, users upload papers, ask questions in a chat that remembers each project, compare methods, browse detected gaps, and export a review report, with every answer tied to the source papers. In a pilot test on fifteen papers with a local model, retrieval reached a Recall@5 of 0.80 and 88% of answers stayed faithful to the sources; retrieval quality was the main limit on accuracy. A study with real users is planned to complement these results.", font: TNR, size: 18, bold: true, italics: true }),
  ],
});
const keywords = new Paragraph({
  alignment: AlignmentType.JUSTIFIED, spacing: { after: 120 },
  children: [
    new TextRun({ text: "Keywords—", font: TNR, size: 18, bold: true, italics: true }),
    new TextRun({ text: "retrieval-augmented generation, multi-agent systems, large language models, automated literature review, research gap identification, vector database, natural language processing", font: TNR, size: 18, italics: true }),
  ],
});

const content = [];
content.push(abstract, keywords);

// I. INTRODUCTION
content.push(heading("Introduction"));
content.push(body("Millions of new scientific articles appear every year, especially in fast-moving fields such as machine learning. For anyone writing a literature review this is a heavy workload: the researcher must find, read, summarise, and compare the relevant papers and pull the findings together before stating the gaps that justify new work. The task is slow, error-prone, and hard to keep current."));
content.push(body("Academic search engines only help with the first step: they return matching documents but leave the reader to understand, compare, and connect them. General chatbots are now used for these tasks, but two problems limit them here. First, they often hallucinate, producing fluent text with wrong or made-up facts and citations. Second, they only know their training data and cannot answer from the specific papers a researcher is using."));
content.push(body("Retrieval-Augmented Generation (RAG) tackles both problems. It first retrieves relevant passages from an external collection, then lets the model write its answer using that retrieved text. A single RAG query, however, is not enough for a full review, because a review is a multi-step job: summarise each paper, compare papers on shared points, spot areas that are under-studied, and write a clear report. We split this job across several agents, each responsible for one step. This makes the system easier to follow and control than one long prompt that tries to do everything at once."));
content.push(body("This paper presents an AI research assistant that combines RAG with a multi-agent design for end-to-end literature review and research-gap identification. Its main contributions are:"));
// bullet list
const bullets = [
  "A multi-agent RAG design in which five agents (retrieval, summarisation, comparison, gap detection, and report writing) are connected by a LangGraph pipeline to carry out a full literature review.",
  "A two-store data design that pairs a ChromaDB vector index for meaning-based search with a PostgreSQL database for the projects, papers, and results.",
  "A grounding method that limits the model to the retrieved passages, so the output stays tied to real sources and hallucination is reduced.",
  "A pluggable language-model layer, based on a bring-your-own-key approach, that lets each user run the assistant on a free local model or on their own cloud key without any change to the pipeline. This keeps the tool free to run and keeps user data private.",
  "A responsive web interface for uploading papers, chatting about them with history saved per project, comparing methods, browsing gaps, and exporting a report.",
];
bullets.forEach(b => content.push(new Paragraph({
  numbering: { reference: "contrib", level: 0 }, alignment: AlignmentType.JUSTIFIED,
  spacing: { after: 20 }, children: [new TextRun({ text: b, font: TNR, size: 20 })] })));
content.push(body("The paper then reviews related work (Section II), presents the architecture (Section III), the five agents and grounding method (Section IV), and the data model (Section V), and reports the implementation (Section VI) and a pilot evaluation (Section VII) before concluding."));

// II. RELATED WORK
content.push(heading("Related Work")); resetSub();
content.push(subheading("Retrieval-Augmented Generation"));
content.push(body("Lewis et al. introduced RAG, which combines a pre-trained sequence-to-sequence generator with a neural retriever over a dense vector index [1]. For each input the retriever selects relevant passages and the generator conditions on them, and the whole model is trained end to end. RAG set new results on knowledge-intensive tasks such as open-domain question answering, produced more factual text than a purely parametric model, and lets the external knowledge be updated without retraining. It is now the standard way to ground LLM output, and forms the base of our system, which extends it from a single retrieve-then-generate step to a pipeline of cooperating agents, since a full literature review needs several distinct reasoning steps."));
content.push(subheading("Scientific and Academic Retrieval"));
content.push(body("Several projects adapt RAG for research use. Lála et al. proposed PaperQA, an agent that answers scientific questions over full-text articles [2]. Rather than a single query, PaperQA works in modular steps, searching for relevant papers, gathering evidence, and summarising it into a cited answer, and it matches human experts on scientific question-answering benchmarks while attaching a citation to every claim. Aytar et al. built a RAG framework for navigating the data-science literature, with a focus on strong retrieval and structured bibliography extraction over large paper collections [3]. Both show the value of citation-aware retrieval, in which each generated statement can be traced back to a source. Our chat and report agents adopt this principle, and our gap-detection agent reasons over the retrieved evidence to identify open problems, a step these systems do not provide."));
content.push(subheading("Multi-Agent Systems for Research Analysis"));
content.push(body("More recent work uses several agents that cooperate on research tasks. Rathod et al. proposed a multi-agent system that evaluates research papers across several levels, from surface text matching to idea-level analysis [4]. Baek et al. introduced ResearchAgent, which generates and iteratively refines research ideas: it starts from a core paper, expands over an entity-centric knowledge store built from concept co-occurrences, and uses reviewing agents to improve the ideas against human-aligned criteria [5]. Tang et al. presented SciAgents, which supports discovery through multi-agent graph reasoning [6], and further work studies agent collaboration for AI-assisted discovery [7]. A recurring lesson is that splitting a complex task across specialised agents is more controllable and easier to inspect than one large prompt, which motivates our decomposition of the review into retrieval, summarisation, comparison, gap detection, and report writing."));
content.push(subheading("Automated Survey and Report Generation"));
content.push(body("A related line of work writes surveys automatically. Liu et al. showed with AutoSurvey that LLMs can write surveys through a multi-stage pipeline that retrieves publications, drafts sections in parallel, and refines them, reaching quality close to human-written surveys [8]. Agentic AutoSurvey extends this to four specialised agents for paper search, topic clustering, writing, and quality checking [9]. Shao et al. proposed STORM, which builds an outline by retrieval and multi-perspective questioning, then writes a grounded article [10]. Our report agent uses similar synthesis techniques, but our system is broader than survey writing: in one application it also supports interactive question answering over the user's own papers, a side-by-side comparison, and explicit research-gap identification with confidence levels."));
content.push(body("Prior work thus contributes RAG for grounding, multi-agent designs for decomposed reasoning, and LLM synthesis for survey writing. Our system unifies these into one end-to-end tool whose distinctive focus is finding research gaps as well as summarising the literature."));

// III. SYSTEM ARCHITECTURE
content.push(heading("System Architecture"));
content.push(body("The system is built in three layers: a presentation layer, an application layer, and a data layer, as shown in Fig. 1. The presentation layer is a single-page web application written in React. It talks to the application layer, a FastAPI service in Python, over a REST interface protected by token-based login. Inside the application layer, a LangGraph controller runs the five-agent pipeline. The data layer has three parts: a ChromaDB vector store that holds the passage embeddings, a PostgreSQL database that holds the structured records, and a language model. The model can be a local one served by Ollama or a cloud service the user supplies; both are reached through the same generation interface, so the rest of the system does not change when the model changes."));
content.push({ __fig: figure("01-system-architecture.png", 1, "Layered system architecture of the multi-agent RAG research assistant.", 680, 600) });
content.push(body("Keeping the layers separate lets each one change on its own. The interface can be redesigned without touching the agents, and the model or vector store can be swapped without changing the API. Table I lists the main technology in each layer and why it was chosen."));

// Table I
const techRows = [
  ["Layer", "Technology", "Role"],
  ["Frontend", "React, Vite, Tailwind CSS, Zustand", "Responsive UI and client state management"],
  ["Backend", "FastAPI (Python)", "Asynchronous REST API and agent orchestration"],
  ["Orchestration", "LangGraph", "Multi-agent pipeline control flow"],
  ["Embeddings", "Sentence embeddings (ChromaDB default)", "Dense passage representations"],
  ["Vector store", "ChromaDB", "Semantic similarity search for retrieval"],
  ["Database", "PostgreSQL", "Structured storage of projects and results"],
  ["LLM (BYOK)", "Ollama · Gemini · OpenAI-compatible", "Grounded reasoning and text generation"],
];
const tbl = new Table({
  width: { size: 4400, type: WidthType.DXA }, columnWidths: [1100, 1500, 1800],
  rows: techRows.map((r, i) => new TableRow({ children: r.map((c, j) => new TableCell({
    width: { size: [1100,1500,1800][j], type: WidthType.DXA },
    margins: { top: 40, bottom: 40, left: 80, right: 80 },
    shading: i === 0 ? { fill: "E6E6E6", type: ShadingType.CLEAR } : undefined,
    borders: { top:{style:BorderStyle.SINGLE,size:1,color:"999999"}, bottom:{style:BorderStyle.SINGLE,size:1,color:"999999"}, left:{style:BorderStyle.SINGLE,size:1,color:"999999"}, right:{style:BorderStyle.SINGLE,size:1,color:"999999"} },
    children: [new Paragraph({ children: [new TextRun({ text: c, font: TNR, size: 16, bold: i===0 })] })],
  })) })),
});
content.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 80 }, children: [new TextRun({ text: "TABLE I.   Technology Stack and Rationale", font: TNR, size: 16, allCaps: false })] }));
content.push(tbl);
content.push(new Paragraph({ spacing: { after: 80 }, children: [] }));

// IV. METHODOLOGY
content.push(heading("Multi-Agent Methodology")); resetSub();
content.push(body("At the heart of the system is a pipeline of five agents that runs in two phases. First, an offline ingestion phase builds the knowledge base from the uploaded papers. Then an online phase answers each user request. Fig. 2 shows the full workflow."));
content.push({ __fig: figure("02-user-workflow.png", 2, "End-to-end workflow across the ingestion, reasoning, and delivery phases.", 700, 640) });
content.push(subheading("Document Ingestion and Embedding"));
content.push(body("When a user uploads a PDF, the system extracts its text with the pypdf library and cleans it (removing invalid characters that would otherwise break storage or embedding). The text is then split into overlapping word windows of about 200 words with a 40-word overlap between neighbours, so that context spanning a boundary is not lost. Each chunk is encoded into a 384-dimensional dense vector using ChromaDB's built-in sentence-embedding model, all-MiniLM-L6-v2, and stored in the collection with metadata that links it to its source paper and project. Ingestion runs once per document. The result is a searchable knowledge base that the agents reason over. Table II lists the main pipeline settings."));

// TABLE II — pipeline parameters
const paramRows = [
  ["Setting", "Value"],
  ["Text extraction", "pypdf, with character sanitisation"],
  ["Chunk size", "~200 words"],
  ["Chunk overlap", "40 words"],
  ["Embedding model", "all-MiniLM-L6-v2 (Sentence-Transformers)"],
  ["Embedding dimension", "384"],
  ["Vector store / search", "ChromaDB, approximate nearest neighbour"],
  ["Retrieved passages (k)", "6 for chat (3–10 in experiments)"],
  ["Re-ranking", "none (planned as future work)"],
];
const pW = [1900, 2400];
[["TABLE II.   Ingestion and Retrieval Settings", paramRows, pW]].forEach(([cap, rows, W]) => {
  const t = new Table({ width: { size: 4300, type: WidthType.DXA }, columnWidths: W,
    rows: rows.map((r, i) => new TableRow({ children: r.map((c, j) => new TableCell({
      width: { size: W[j], type: WidthType.DXA }, margins: { top: 40, bottom: 40, left: 80, right: 80 },
      shading: i === 0 ? { fill: "E6E6E6", type: ShadingType.CLEAR } : undefined,
      borders: { top:{style:BorderStyle.SINGLE,size:1,color:"999999"}, bottom:{style:BorderStyle.SINGLE,size:1,color:"999999"}, left:{style:BorderStyle.SINGLE,size:1,color:"999999"}, right:{style:BorderStyle.SINGLE,size:1,color:"999999"} },
      children: [new Paragraph({ children: [new TextRun({ text: c, font: TNR, size: 16, bold: i===0 })] })] })) })) });
  content.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 80 }, children: [new TextRun({ text: cap, font: TNR, size: 16 })] }));
  content.push(t); content.push(new Paragraph({ spacing: { after: 80 }, children: [] }));
});
content.push(subheading("Retrieval Agent"));
content.push(body("For a user question, the retrieval agent encodes the question with the same embedding model and runs an approximate nearest-neighbour search in ChromaDB, filtered to the current project, returning the top-k most similar chunks. We use k of 6 for the chat by default; the experiments in Section VII vary k from 3 to 10. The current system uses first-stage dense retrieval only, without a second re-ranking pass; adding a cross-encoder re-ranker is left as future work. Because the search works on meaning rather than exact words, it finds the right passages even when the wording differs from the question. These passages are the evidence that every later agent uses. For chat questions, the system also prepends the opening text and stored summary of each paper, so the assistant can answer questions about a paper's authors, title, or date, not only its content."));
content.push(subheading("Summarisation, Comparison and Gap-Detection Agents"));
content.push(body("The summarisation agent reduces each paper to its main contributions and findings. The comparison agent lines the papers up on shared points, namely method, datasets, results, and limitations, and produces the comparison table shown in the interface. The gap-detection agent reads across the summaries and the comparison to point out under-studied topics, marking each gap with a confidence level of high, medium, or low."));
content.push(subheading("Report-Generation Agent and Grounding"));
content.push(body("Last, the report agent writes a literature-review document from the summaries, the comparison, and the gaps, which the user can export. In every agent, the model is held to the retrieved passages: it is told to answer only from the supplied evidence and to tie each statement to its source paper. This is the system's main guard against hallucination, because the output can be checked against the user's own papers. The generated Markdown is cleaned before display, so structured output such as the comparison table shows correctly no matter which model produced it."));

content.push(subheading("Agent Prompting Strategy"));
content.push(body("Each agent uses a fixed prompt in two parts: a system message that sets an expert-analyst role and the grounding rule (use only the supplied evidence, attribute every claim, and do not invent facts), and a task message carrying the retrieved text and requesting a specific, structured output that the back end can parse. The summarisation prompt asks for a prose summary covering the problem, method, datasets, results, contributions, and limitations, plus key findings. The comparison prompt asks for one Markdown table with fixed rows (problem, method, datasets, results, contribution, limitation) and one column per paper, each cell drawn only from the summaries. The gap-detection prompt asks for three to five gaps in a fixed four-field form: title, description, future direction, and confidence. The report prompt requests a review with fixed sections, and the chat prompt supplies the excerpts plus each paper's opening text and summary, asks for a direct cited answer, and tells the model to say when information is absent rather than guess."));

// V. DATA MODEL
content.push(heading("Data Model"));
content.push(body("The system uses two stores on purpose, keeping the structured records apart from the text meaning, as shown in Fig. 3. A PostgreSQL database holds seven tables: users, projects, papers, summaries, research_gaps, reports, and chat_messages. The links between them are simple: a user owns many projects, a project holds many papers and one saved conversation, and each paper, gap, report, and chat message points back to its parent. Foreign keys with cascading deletion keep the data consistent when something is removed. The users table also stores each user's own model settings, namely the provider, key, endpoint, and model name, so a user's key stays tied to their account and is used only for their own requests."));
content.push({ __fig: figure("03-database-schema.png", 3, "Entity-relationship model: PostgreSQL relations and the ChromaDB collection.", 740, 610) });
content.push(body("Alongside the database, ChromaDB keeps one collection of paper chunks, each storing the chunk text, its embedding, and metadata naming the source paper and project. The two stores connect through the paper identifier in that metadata, giving each store the work it does best: PostgreSQL for exact, filtered look-ups, and ChromaDB for meaning-based search."));

// VI. IMPLEMENTATION
content.push(heading("Implementation"));
content.push(body("The system is fully implemented and runs end to end. The React front end provides views for the dashboard, upload, research chat, literature review, gaps, and report export. The FastAPI back end is secured with JSON Web Token login and keeps each user's data separate. A LangGraph state graph runs the five agents, summarising the papers in parallel and then running comparison and gap detection together before writing the report. All results, including the per-project chat history, are stored in PostgreSQL, so conversations survive logout; when a paper is added or removed, the project analysis is cleared and re-run over the current papers. The model layer accepts any provider: a free local model through Ollama by default, or a user-supplied cloud key (Google Gemini or any OpenAI-compatible service) stored with the account and used only for that user."));

// VII. DISCUSSION
content.push(heading("Discussion and Evaluation"));
content.push(body("Because every statement is tied to a retrieved passage, the output can be checked against the source papers, which is the key benefit over a general chatbot that can state untrue things. Splitting the work across agents also makes the system easier to inspect and improve step by step, and running on a local model or the user's own key keeps the papers private and free of shared API cost."));
content.push(body("Claims are verified against the sources in two ways. Every chat answer cites the excerpts it draws on, for example [1] or [2], so the user can trace each statement to a passage, and our faithfulness score measures exactly this: the fraction of answers in which every stated fact is supported by a cited passage, which reached 0.88. An automatic follow-up check that flags any sentence not supported by a retrieved passage is a natural next step and is left as future work. Given an answer correctness of 0.58, we position the assistant as a verification-required aid that accelerates a literature review rather than an autonomous reviewer whose output can be trusted unchecked; the interface deliberately keeps every answer beside its sources so the user can confirm each claim before using it.", { highlight: "yellow" }));
content.push(new Paragraph({ spacing: { before: 120, after: 60 },
  children: [new TextRun({ text: "Evaluation Setup.  ", font: TNR, size: 20, italics: true, bold: true })] }));
content.push(body("We built the benchmark from the corpus in five steps. First, we selected fifteen papers on RAG, multi-agent systems, and automated survey writing, and uploaded them into one project. Second, we manually wrote forty-five questions of three kinds: factual or metadata questions (for example, the authors, dataset, or benchmark of a paper), conceptual questions about a method or idea, and cross-paper questions that compare several papers; for each question we also wrote a short reference answer and marked the paper that holds the answer, so that both the answer and the retrieval could be checked. Third, we wrote five reference summaries for well-known papers, to score the summariser. Fourth, we added twelve questions whose answers are not in any of the papers, to test whether the system declines to answer. Fifth, we fixed the language model to the local qwen2.5:14b and kept the same settings for every run."));
content.push(body("Each part was scored with a suitable measure over the full forty-five-question benchmark unless stated otherwise. Retrieval used Recall@k and Mean Reciprocal Rank [11] at the paper level, where a hit means a chunk from the correct paper appears in the top-k results. Summaries used ROUGE-L [12] and BERTScore [13] against the reference summaries; because these lexical-overlap measures penalise valid paraphrasing, we treat them only as secondary indicators and rely for summary quality on the judge's coverage and faithfulness scores, with human ratings planned. Answer correctness, faithfulness, and comparison-table cell accuracy were graded by an independent judge, Claude (Anthropic), a commercial model substantially larger than the qwen2.5:14b under test, following the LLM-as-a-judge protocol [14], so the system never graded its own output. The judge applied fixed criteria: an answer counted as correct only when it matched both the written reference answer and the source paper, with a partial-credit band for partly-correct answers; as faithful only when every stated fact was supported by a retrieved passage with no misattribution; and a comparison cell as accurate only when it matched the corresponding paper. As LLM judges are known to be lenient, we read these scores as indicative and plan a human-verified calibration subsample before the full user study. Latency and cost were measured from real runs. We first report a main evaluation of the whole system on the full benchmark, then six experiments that each change one factor. Table III gives the main results.", { highlight: "yellow" }));

const evalRows = [
  ["Component", "Metric", "Result"],
  ["Retrieval", "Recall@5 / Recall@3", "0.80 / 0.71"],
  ["Retrieval", "MRR@5", "0.65"],
  ["Summarisation", "ROUGE-L / BERTScore-F1", "0.23 / 0.26"],
  ["Comparison", "Cell accuracy", "0.85"],
  ["Research chat", "Answer correctness", "0.58"],
  ["Research chat", "Faithfulness", "0.88"],
  ["Research chat", "Out-of-corpus abstention", "0.30"],
  ["Efficiency", "Chat latency", "~30 s"],
  ["Efficiency", "Cost per query", "$0"],
];
const evalW = [1300, 1900, 1100];
const tbl2 = new Table({
  width: { size: 4300, type: WidthType.DXA }, columnWidths: evalW,
  rows: evalRows.map((r, i) => new TableRow({ children: r.map((c, j) => new TableCell({
    width: { size: evalW[j], type: WidthType.DXA }, margins: { top: 40, bottom: 40, left: 80, right: 80 },
    shading: i === 0 ? { fill: "E6E6E6", type: ShadingType.CLEAR } : undefined,
    borders: { top:{style:BorderStyle.SINGLE,size:1,color:"999999"}, bottom:{style:BorderStyle.SINGLE,size:1,color:"999999"}, left:{style:BorderStyle.SINGLE,size:1,color:"999999"}, right:{style:BorderStyle.SINGLE,size:1,color:"999999"} },
    children: [new Paragraph({ children: [new TextRun({ text: c, font: TNR, size: 16, bold: i===0 })] })],
  })) })),
});
content.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 80 }, children: [new TextRun({ text: "TABLE III.   Pilot Evaluation Results (local qwen2.5:14b)", font: TNR, size: 16 })] }));
content.push(tbl2);
content.push(new Paragraph({ spacing: { after: 80 }, children: [] }));

content.push(body("Some qualities are hard to capture with automatic metrics. As human ratings were not collected for this pilot, we also scored the generated text with an LLM-as-a-judge method [14], using the same independent judge on a five-point scale. The summaries scored 4.8 for coverage and 5.0 for faithfulness, the research gaps 4.0 for validity and 3.7 for usefulness, and the report 3, 4, and 4 for coverage, coherence, and citation. The high summary scores, beside their low ROUGE-L, confirm that word-overlap metrics undervalue a good summary written in different words. These judge scores complement rather than replace the automatic metrics, and should be read with the known leniency of LLM judges in mind."));
content.push(bodySeg([{t:"Three findings stand out. First, retrieval is the main bottleneck: answer correctness closely follows retrieval quality, and most wrong answers followed a wrong-paper retrieval, so a stronger retriever such as BGE-M3 with re-ranking is the clearest way to improve accuracy. Second, faithfulness is high at 0.88; only a few answers linked a fact to the wrong source, showing that grounding sharply limits hallucination without removing it. "},{t:"Third, the assistant is weak at refusing out-of-corpus questions, which we examine next.",hl:true}]));
content.push(body("The weak out-of-corpus abstention needs explanation, since a 0.30 acknowledged-refusal rate means the system answered most unsupported questions instead of declining. This is a direct consequence of the chat prompt, which is deliberately written to be maximally helpful: it instructs the model never to refuse a reasonable question about the papers and, when a detail is missing, to offer the closest related information rather than stop. On a question whose answer is absent from the corpus the model therefore falls back on its own parametric knowledge. The remedy is a guardrail we are adding rather than a redesign: the model is instructed to answer only when at least one retrieved passage is relevant and otherwise to reply that the question lies outside the uploaded papers, backed by a minimum retrieval-similarity threshold so that low-scoring retrievals trigger a refusal. Because most errors and the low abstention both trace back to retrieval and prompting, better retrieval (re-ranking) and this refusal guardrail are the two highest-value next steps, and they also raise the current 0.58 answer correctness and MRR@5 of 0.65.", { highlight: "yellow" }));

content.push(new Paragraph({ spacing: { before: 120, after: 60 },
  children: [new TextRun({ text: "Comparative Experiments.  ", font: TNR, size: 20, italics: true, bold: true })] }));
content.push(bodySeg([{t:"To probe the main design choices, we ran "},{t:"six",hl:true},{t:" experiments. Each one changes a single factor and keeps everything else fixed, so the effect of that factor is clear. All "},{t:"six",hl:true},{t:" use the fifteen-paper corpus and the benchmark described above."}]));

const mkTable = (cap, rows, W, hl) => {
  const t = new Table({ width: { size: 4300, type: WidthType.DXA }, columnWidths: W,
    rows: rows.map((r, i) => new TableRow({ children: r.map((c, j) => new TableCell({
      width: { size: W[j], type: WidthType.DXA }, margins: { top: 40, bottom: 40, left: 80, right: 80 },
      shading: i === 0 ? { fill: "E6E6E6", type: ShadingType.CLEAR } : undefined,
      borders: { top:{style:BorderStyle.SINGLE,size:1,color:"999999"}, bottom:{style:BorderStyle.SINGLE,size:1,color:"999999"}, left:{style:BorderStyle.SINGLE,size:1,color:"999999"}, right:{style:BorderStyle.SINGLE,size:1,color:"999999"} },
      children: [new Paragraph({ children: [new TextRun({ text: c, font: TNR, size: 16, bold: i===0 })] })] })) })) });
  content.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 80 }, children: [new TextRun({ text: cap, font: TNR, size: 16, highlight: hl ? "yellow" : undefined })] }));
  content.push(t); content.push(new Paragraph({ spacing: { after: 80 }, children: [] }));
};
const modelRows = [["Model", "Answer correctness", "Avg latency"], ["Qwen2.5 3B", "0.47", "9 s"], ["Qwen2.5 7B", "0.40", "13 s"], ["Qwen2.5 14B", "0.58", "47 s"]];
const ragRows = [["Setup", "Answer correctness"], ["Full system (with retrieval)", "0.60"], ["Model alone (no retrieval)", "0.04"]];
const topkRows = [["k", "Recall@k", "MRR@k"], ["3", "0.71", "0.63"], ["5", "0.80", "0.65"], ["8", "0.84", "0.66"], ["10", "0.84", "0.66"]];
const corpusRows = [["Corpus", "Recall@5", "Answer correctness"], ["10 papers", "0.87", "0.68"], ["15 papers", "0.87", "0.65"]];
const benchRows = [["Model", "25 questions", "45 questions"], ["Qwen2.5 3B", "0.48", "0.47"], ["Qwen2.5 7B", "0.40", "0.40"], ["Qwen2.5 14B", "0.60", "0.58"]];

content.push(bodySeg([{t:"The first experiment varies the language model. We ran the same forty-five questions through the full system on three sizes of the Qwen2.5 model, 3B, 7B, and 14B, holding retrieval the same for all three. As Table IV shows, the 14B model was clearly the most accurate, but about five times slower than the 3B model. The 7B model gave no gain over the 3B on this task, so more parameters only paid off at the 14B scale. The right choice therefore depends on whether speed or accuracy matters more for the user. "},{t:"The 47 s reported here for the 14B model is the mean over this forty-five-question run and is higher than the approximate 30 s typical chat time in Table III, which was measured on the smaller twenty-five-question pilot set; the mean is raised by a few long-context questions.",hl:true}]));
mkTable("TABLE IV.   Effect of Model Size (same retrieval)", modelRows, [1300, 1900, 1100]);
content.push({ __fig: figure("04-results-barchart.png", 4, "Answer correctness by model size (from Table IV); larger is better.", 6600, 3531) });

content.push(body("The second experiment measures the value of retrieval itself. We asked twenty-five of the questions to the 14B model alone, with no papers supplied, and compared it against the full system on the same questions. As Table V shows, the gap is large: the full system answered 60% correctly, but the model alone answered only 4%. Without the papers the model usually replied that it did not have the information, and occasionally invented an author or a venue. This confirms that the retrieval step, not the model on its own, is what makes the assistant useful."));
mkTable("TABLE V.   Value of Retrieval (RAG vs no-RAG)", ragRows, [2600, 1700]);
content.push({ __fig: figure("05-rag-barchart.png", 5, "Answer correctness with and without retrieval (from Table V): the papers are what make the assistant useful.", 6600, 3531) });

content.push(body("The third experiment varies how many passages are retrieved, the value of k. Table VI reports Recall at k of 3, 5, 8, and 10. Recall rises from 0.71 at k of 3 to 0.84 at k of 8 and then stops improving, which shows that retrieving more passages helps only up to a point. This supports raising the default k to about 8, beyond which extra passages mainly add noise rather than new evidence."));
mkTable("TABLE VI.   Effect of Retrieval Depth (top-k)", topkRows, [1000, 1650, 1650]);

content.push(bodySeg([{t:"The fourth experiment varies the size of the paper collection. We built a smaller corpus of ten papers, a subset of the fifteen, and re-ran "},{t:"the thirty-seven questions that are answerable in both corpora on each",hl:true},{t:". As Table VII shows, retrieval was identical, with Recall@5 of 0.87 for both, and answer correctness fell only slightly, from 0.68 to 0.65, because the five extra papers add a little distracting context. "},{t:"The higher Recall@5 of 0.87 here, against the 0.80 in Table III, is not a different retriever but the effect of this smaller thirty-seven-question shared subset, whereas Table III is measured over the full forty-five-question benchmark.",hl:true},{t:" The system therefore scales from ten to fifteen papers with almost no loss, which is a useful property as a user's library grows."}]));
mkTable("TABLE VII.   Effect of Corpus Size (same questions)", corpusRows, [1400, 1450, 1450]);

content.push(body("The fifth experiment checks that the results are stable, and not an accident of which questions we chose. We compared the model correctness on the first twenty-five questions with the full forty-five. As Table VIII shows, the scores barely move, by at most 0.02, and the ranking is unchanged: the 14B model is best and the 7B is no better than the 3B. This gives confidence that the findings are reliable rather than noise from a small sample."));
mkTable("TABLE VIII.   Stability across Benchmark Size", benchRows, [1400, 1450, 1450]);

const baselineRows = [["Setup", "Answer correctness"], ["Full multi-agent system", "0.60"], ["Single-prompt RAG (same retrieval)", "0.40"]];
content.push(body("The sixth experiment isolates the value of the multi-agent design itself, testing directly whether the decomposition adds quality over a plain pipeline. Where Experiment 2 removed retrieval, this one keeps retrieval and removes the agents. We built a single-prompt RAG baseline that uses the same qwen2.5:14b model and the same retrieval, that is the same top-six chunks from the same index, but drops the agent decomposition: the retrieved excerpts are placed in one generic prompt with no per-paper summaries, no opening-text metadata block, and no specialised role prompt. We ran it on the same twenty-five questions answered by the full system and graded both with the independent judge. As Table IX shows, the full multi-agent system answered 0.60 correctly against 0.40 for the single-prompt baseline, a gain of 0.20, about fifty per cent relative. The gap is concentrated in metadata and cross-paper questions, such as a paper's authors, venue, or which paper does something: the baseline abstains on most of these because the raw retrieved chunks rarely contain a paper's front matter, whereas the full system supplies each paper's opening text and summary through its ingestion and summarisation agents. The multi-agent decomposition therefore adds measurable quality beyond retrieval alone, although on this question-answering task the improvement comes mainly from the richer, agent-assembled context rather than from multi-step reasoning.", { highlight: "yellow" }));
mkTable("TABLE IX.   Multi-Agent System vs Single-Prompt RAG (same retrieval and model)", baselineRows, [2600, 1700], true);

content.push(body("Threats to validity. The evaluation has limits that we state plainly. It is a single-model case study on one machine, so the absolute numbers may differ with another model or setup, although the relative comparisons should still hold because every setting was graded the same way. The reference summaries were written with AI assistance rather than by hand, and the benchmark, while covering three question types, is modest in size (fifteen papers, forty-five answerable and twelve unanswerable questions); expanding it with more papers and questions is planned. Correctness and faithfulness were graded by the independent judge rather than by human experts; the planned user study will add evaluation by two to three independent researchers or lecturers, a usability questionnaire based on the System Usability Scale [15], and a human-verified subsample to calibrate the judge, and will measure how much the tool helps in practice. Finally, the contribution is an integrative system rather than a new algorithm: each component draws on prior work, and Experiment 6 tests, rather than assumes, that the multi-agent design adds quality over a single-prompt RAG pipeline.", { highlight: "yellow" }));


// VIII. CONCLUSION
content.push(heading("Conclusion and Future Work"));
content.push(bodySeg([{t:"This paper presented the design and build of an AI research assistant that joins retrieval-augmented generation with five cooperating agents to support literature review and research-gap identification. We described the three-layer architecture, the five agents and the grounding method, and a two-store data model that pairs meaning-based search in ChromaDB with a PostgreSQL database. The full system, from the web interface to the FastAPI back end, the LangGraph pipeline, the two data stores, and the pluggable bring-your-own-key model layer, is built and runs end to end, producing answers that stay tied to the source papers. A pilot evaluation showed strong retrieval and highly faithful output, and it pointed to retrieval as the main limit on accuracy. "},{t:"Future work will run the planned user study with two to three independent researchers and a usability questionnaire, expand the benchmark with more papers and questions and a human-verified subsample to calibrate the judge, add a stronger retriever such as BGE-M3 with re-ranking, add the refusal guardrail so the assistant declines questions the papers do not cover, and extend the system to read figures and tables and to support privacy-preserving use across institutions.",hl:true}]));

// REFERENCES
content.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 200, after: 100 }, children: [new TextRun({ text: "References", font: TNR, size: 20, allCaps: true })] }));
const refs = [
  "P. Lewis et al., “Retrieval-augmented generation for knowledge-intensive NLP tasks,” in Proc. Adv. Neural Inf. Process. Syst. (NeurIPS), 2020. [Online]. Available: https://arxiv.org/abs/2005.11401",
  "J. Lála et al., “PaperQA: Retrieval-augmented generative agent for scientific research,” arXiv:2312.07559, 2023. [Online]. Available: https://arxiv.org/abs/2312.07559",
  "B. Aytar et al., “A retrieval-augmented generation framework for academic literature navigation in data science,” arXiv:2412.15404, 2024. [Online]. Available: https://arxiv.org/abs/2412.15404",
  "S. Rathod et al., “Beyond text matching: A multi-agent system for comprehensive research paper evaluation,” in Proc. IEEE Conf., 2025, doi: 10.1109/PUNECON67554.2025.11378097. [Online]. Available: https://ieeexplore.ieee.org/document/11378097",
  "J. Baek et al., “ResearchAgent: Iterative research idea generation over scientific literature with large language models,” arXiv:2404.07738, 2024. [Online]. Available: https://arxiv.org/abs/2404.07738",
  "Y. Tang et al., “SciAgents: Automating scientific discovery through multi-agent intelligent graph reasoning,” arXiv:2409.05556, 2024. [Online]. Available: https://arxiv.org/abs/2409.05556",
  "“Multi-agent collaboration for AI-assisted scientific discovery,” arXiv:2502.18864, 2025. [Online]. Available: https://arxiv.org/abs/2502.18864",
  "Y. Liu et al., “AutoSurvey: Large language models can automatically write surveys,” arXiv:2406.10252, 2024. [Online]. Available: https://arxiv.org/abs/2406.10252",
  "“Agentic AutoSurvey: Let LLMs survey LLMs,” arXiv:2509.18661, 2025. [Online]. Available: https://arxiv.org/abs/2509.18661",
  "Y. Shao et al., “STORM: Synthesis of topic outlines through retrieval and multi-perspective question asking,” arXiv:2402.14207, 2024. [Online]. Available: https://arxiv.org/abs/2402.14207",
  "E. M. Voorhees, “The TREC-8 question answering track report,” in Proc. 8th Text REtrieval Conf. (TREC-8), 1999, pp. 77–82.",
  "C.-Y. Lin, “ROUGE: A package for automatic evaluation of summaries,” in Proc. ACL Workshop Text Summarization Branches Out, 2004, pp. 74–81.",
  "T. Zhang, V. Kishore, F. Wu, K. Q. Weinberger, and Y. Artzi, “BERTScore: Evaluating text generation with BERT,” in Proc. Int. Conf. Learn. Representations (ICLR), 2020. [Online]. Available: https://arxiv.org/abs/1904.09675",
  "L. Zheng et al., “Judging LLM-as-a-judge with MT-Bench and Chatbot Arena,” in Proc. Adv. Neural Inf. Process. Syst. (NeurIPS), 2023. [Online]. Available: https://arxiv.org/abs/2306.05685",
  "J. Brooke, “SUS: A ‘quick and dirty’ usability scale,” in Usability Evaluation in Industry, P. W. Jordan et al., Eds. London, U.K.: Taylor & Francis, 1996, pp. 189–194.",
];
refs.forEach((r, i) => content.push(ref(i + 1, r)));

// ===========================================================================
// Split the body: normal text flows in two columns; figures marked with __fig get
// their own full-width (single-column) section so they span both columns and are legible.
const PAGE = { size: { width: 12240, height: 15840 }, margin: { top: 1080, right: 900, bottom: 1440, left: 900 } };
const TWOCOL = { page: PAGE, type: SectionType.CONTINUOUS, column: { count: 2, space: 360, equalWidth: true, separate: false } };
const bodyChildren = [];
for (const it of content) {
  if (it && it.__fig) bodyChildren.push(...it.__fig);
  else bodyChildren.push(it);
}
const bodySections = [{ properties: TWOCOL, children: bodyChildren }];

const doc = new Document({
  numbering: { config: [
    { reference: "contrib", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 360, hanging: 200 } } } }] },
  ]},
  styles: { default: { document: { run: { font: TNR, size: 20 } } } },
  sections: [
    { // full-width title block — US Letter, IEEE margins
      properties: { page: PAGE },
      children: [ titlePara, ...authorBlock, new Paragraph({ spacing: { after: 120 }, children: [] }) ],
    },
    ...bodySections,
  ],
});

Packer.toBuffer(doc).then(buf => {
  fs.writeFileSync("C:/Users/kyawt/Desktop/Research Assistant AI Agent/docs/Fix Highlight.docx", buf);
  console.log("WROTE Fix Highlight.docx");
});
