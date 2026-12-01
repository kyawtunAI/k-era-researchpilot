"""The multi-agent pipeline.

Each agent is a small, focused function that takes paper evidence and asks the
LLM (via llm.generate) to do one job. Everything is grounded in the user's own
papers so the output stays factual and citable.
"""
import re
import textwrap

from . import chroma_client
from .llm import generate

MAX_CHARS = 14000   # how much of a paper to read for summarisation
HEAD_CHARS = 2000   # opening of each paper (title / authors / abstract / date)


# ---- Markdown clean-up ----------------------------------------------------
def clean_markdown(text: str) -> str:
    """Make LLM markdown safe to render.

    Models often wrap their answer in a ``` fence, or indent it — either makes
    Markdown render the whole thing as a literal code block instead of a table.
    This normalises the output so tables always render as tables.
    """
    t = (text or "").strip()
    if not t:
        return ""

    # 1. Unwrap an outer code fence: ```markdown\n…\n```
    m = re.match(r"(?s)^(?:```|~~~)[^\n]*\n(.*?)(?:```|~~~)\s*$", t)
    if m:
        t = m.group(1)
    # 2. Drop any stray/unbalanced fence lines left behind.
    t = re.sub(r"(?m)^\s*(?:```|~~~)[^\n]*$", "", t)
    # 3. Remove indentation shared by every line (4+ spaces = code block).
    t = textwrap.dedent(t)
    # 4. Table rows must start at column 0 to be parsed as a table.
    t = re.sub(r"(?m)^[ \t]+(\|)", r"\1", t)
    # 5. A table needs a blank line before it, or it merges into the paragraph above.
    t = re.sub(r"(?m)^(?![ \t]*\|)(\S[^\n]*)\n(\|[^\n]*\|)$", r"\1\n\n\2", t)
    # 6. Collapse the runs of blank lines the steps above can leave.
    t = re.sub(r"\n{3,}", "\n\n", t)
    return t.strip()


# ---- 1. Retrieval agent ---------------------------------------------------
def retrieve(question: str, project_id: int, k: int = 4) -> list[dict]:
    """Find the most relevant paper chunks for a question."""
    return chroma_client.search(question, n_results=k, project_id=project_id)


# ---- 2. Summarization agent -----------------------------------------------
def summarize_paper(filename: str, raw_text: str, cfg: dict | None = None) -> dict:
    text = (raw_text or "")[:MAX_CHARS]
    if not text.strip():
        return {"summary": "No readable text was extracted from this paper.", "key_findings": ""}
    system = ("You are an expert academic research assistant. Read the paper carefully and write a "
              "thorough, accurate summary that captures all the important information. "
              "Use ONLY the provided text and never invent details.")
    prompt = (f"Paper: {filename}\n\nPaper text:\n{text}\n\n"
              "Write a COMPREHENSIVE summary as flowing prose (6-10 sentences) that covers:\n"
              "- the problem and motivation,\n- the method / approach proposed,\n"
              "- the datasets or data used,\n- the main results and findings,\n"
              "- the key contributions and any stated limitations.\n\n"
              "Then, on a new line, write:\n"
              "KEY FINDINGS:\n- 3 to 5 bullet points of the single most important findings.")
    out = generate(prompt, system, cfg).strip()
    summary, findings = out, ""
    # Only split on a KEY FINDINGS header that starts its own line (not the word
    # "key findings" appearing inside a sentence).
    m = re.search(r"(?im)^[\s#*\-\d\.\)]*key[ _-]*findings\b\s*:?", out)
    if m:
        summary = out[:m.start()].strip()
        findings = out[m.end():].strip()
    # strip conversational preambles and a leading "SUMMARY:" label
    summary = re.sub(r"(?is)^\s*(here('| i)s|below is|sure[,!.:]?|certainly[,!.:]?).*?:\s*", "", summary)
    summary = re.sub(r"(?i)^\s*summary\s*:?\s*", "", summary).strip()
    if len(summary) < 40:            # parsing went wrong → keep the whole text
        summary, findings = out, ""
    return {"summary": summary.strip(), "key_findings": findings.strip()}


# ---- 3. Comparison agent --------------------------------------------------
def compare_papers(papers: list[dict], cfg: dict | None = None) -> str:
    """papers: [{title, summary}] -> a GitHub-flavoured Markdown table."""
    block = "\n\n".join(f"Paper {i+1} ({p['title']}):\n{p['summary']}" for i, p in enumerate(papers))
    system = "You are an expert research analyst who compares papers rigorously and objectively using only the given summaries."
    prompt = (f"{block}\n\nBuild ONE detailed GitHub-flavoured Markdown table comparing the papers.\n"
              "Rules:\n"
              "- First column header is 'Aspect'; then one column per paper (use short paper names).\n"
              "- Include these rows: Problem Addressed, Method / Approach, Datasets, Main Results, Key Contribution, Limitation.\n"
              "- Put EACH row on its OWN line and start/end every row with a pipe |.\n"
              "- Each cell should be informative but concise (max ~18 words); never put a pipe inside a cell.\n"
              "- Base every cell only on the summaries; write 'Not specified' if unknown.\n"
              "- Output ONLY the table, then two sentences below it summarising the biggest difference between the papers.\n"
              "- CRITICAL FORMATTING: output the table as RAW Markdown. Do NOT wrap it in a code "
              "block, do NOT use ``` backticks, and do NOT indent any line with spaces. "
              "The first character of every table row must be the pipe character |.")
    return clean_markdown(generate(prompt, system, cfg))


# ---- 4. Gap-detection agent -----------------------------------------------
def detect_gaps(papers: list[dict], cfg: dict | None = None) -> str:
    block = "\n\n".join(f"Paper {i+1} ({p['title']}):\n{p['summary']}" for i, p in enumerate(papers))
    system = ("You are a senior research advisor. Identify meaningful, specific research gaps and propose "
              "concrete, actionable future work, using only the given summaries. Be precise and academic.")
    prompt = (f"{block}\n\nIdentify 3-5 important and SPECIFIC research gaps revealed across these papers "
              "(things not yet studied, unsolved problems, or limitations shared by the papers). "
              "For EACH gap output EXACTLY these four lines, then a blank line:\n"
              "GAP: <clear specific title, no numbering, no markdown>\n"
              "DESC: <2-3 full sentences explaining what the gap is and why it matters>\n"
              "FUTURE: <one concrete, actionable future research direction to address it>\n"
              "CONFIDENCE: <High, Medium or Low — how strongly the papers support this gap>\n"
              "Do not add anything else.")
    return generate(prompt, system, cfg)


# ---- 5. Report agent ------------------------------------------------------
def generate_report(project_name: str, papers: list[dict], gaps_text: str, cfg: dict | None = None) -> str:
    block = "\n\n".join(f"Paper: {p['title']}\nSummary: {p['summary']}" for p in papers)
    system = ("You are an expert academic writer. Write a clear, professional, well-structured literature "
              "review grounded ONLY in the given material. Use an academic tone and Markdown formatting.")
    prompt = (f"Project: {project_name}\n\nPaper summaries:\n{block}\n\nIdentified research gaps:\n{gaps_text}\n\n"
              "Write a literature review with these Markdown sections:\n"
              "## Overview — what area these papers cover and why it matters.\n"
              "## Summary of Papers — a short paragraph per paper.\n"
              "## Comparative Analysis — how the papers relate, agree or differ.\n"
              "## Research Gaps & Future Directions — the gaps and concrete future work.\n"
              "## Conclusion — a concise closing.\n"
              "Base every statement only on the material above; do not invent references.\n"
              "Output RAW Markdown — do NOT wrap the answer in a code block or ``` backticks.")
    return clean_markdown(generate(prompt, system, cfg))


# ---- Chat (RAG) -----------------------------------------------------------
def answer_question(question: str, project_id: int, papers_context: list | None = None, k: int = 6, cfg: dict | None = None) -> dict:
    """Answer a question about the project's papers.

    papers_context: [{filename, head, summary}] — the opening of each paper (which
    holds the title, authors and dates) plus its summary, so metadata questions
    ("who wrote it?", "when was it published?", "what is the title?") can be answered.
    """
    chunks = retrieve(question, project_id, k)
    if not chunks and not papers_context:
        return {"answer": "No papers have been uploaded to this project yet, so there is nothing to answer from. Upload a PDF first.", "sources": []}

    parts = []
    for p in (papers_context or []):
        block = [f"=== PAPER: {p['filename']} ==="]
        if p.get("head"):
            block.append(f"Opening text (contains title, authors, affiliations, dates, abstract):\n{p['head']}")
        if p.get("summary"):
            block.append(f"Summary:\n{p['summary']}")
        parts.append("\n".join(block))
    for i, c in enumerate(chunks):
        parts.append(f"[Excerpt {i+1}] {c['text']}")
    context = "\n\n".join(parts)

    system = (
        "You are a professional AI research assistant. You help the user understand THEIR uploaded research "
        "papers. The context below is drawn from those papers — it includes each paper's opening text "
        "(with the title, authors, affiliations, dates and abstract), its summary, and relevant excerpts.\n\n"
        "Answer the user's question directly, accurately and completely using this context. You CAN answer "
        "questions about the title, authors, publication date, venue, methods, results, contributions and "
        "limitations — read the opening text carefully for metadata like authors and dates. "
        "Write in clear, professional prose; use lists or tables when helpful; cite excerpts inline like [1]. "
        "If a specific detail genuinely is not present anywhere in the context, say so briefly and then give "
        "the most helpful related information you can. Never refuse a reasonable question about the papers."
    )
    prompt = f"Context from the user's uploaded papers:\n{context}\n\nUser question: {question}\n\nProfessional answer:"
    answer = clean_markdown(generate(prompt, system, cfg))
    return {"answer": answer, "sources": chunks}
