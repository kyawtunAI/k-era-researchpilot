"""LangGraph orchestration of the multi-agent pipeline.

This matches the project's pipeline diagram exactly:

    retrieve ─► summarize_one (one PARALLEL branch per paper) ─► compare ─┐
                                                              └► gaps ────┴─► report

Order:
  1. retrieve      — runs first, gathers the papers' material (sequential).
  2. summarize     — a separate branch PER PAPER, all run in parallel (fan-out).
  3. compare + gaps— run in parallel once all summaries are ready.
  4. report        — runs last, waits for compare and gaps (fan-in).

LangGraph's `Send` gives the true per-paper parallelism; the `operator.add`
reducer collects every branch's summary back into one list.
"""
import operator
from typing import Annotated, TypedDict

from langgraph.graph import START, END, StateGraph
from langgraph.types import Send

from . import agents


class PipelineState(TypedDict, total=False):
    project_name: str
    papers: list                              # input: [{title, raw_text}]
    cfg: dict                                 # the user's LLM config (BYOK)
    summaries: Annotated[list, operator.add]  # collected from the parallel branches
    comparison: str
    gaps: str
    report: str


# ---- 1. Retrieval agent (sequential, first) -------------------------------
def _retrieve_node(state: PipelineState) -> dict:
    """Gather the material the other agents will work on."""
    return {"papers": state["papers"]}


# ---- fan-out: one parallel branch per paper -------------------------------
def _fan_out(state: PipelineState):
    # carry the user's cfg into each parallel branch
    return [Send("summarize_one", {"paper": p, "cfg": state.get("cfg")}) for p in state["papers"]]


# ---- 2. Summarization agent (one paper per parallel branch) ---------------
def _summarize_one(state: dict) -> dict:
    p = state["paper"]
    s = agents.summarize_paper(p["title"], p.get("raw_text", ""), state.get("cfg"))
    return {"summaries": [{"title": p["title"], "summary": s["summary"], "key_findings": s["key_findings"]}]}


# ---- 3. Comparison + Gap detection (run in parallel) ----------------------
def _compare_node(state: PipelineState) -> dict:
    papers = [{"title": s["title"], "summary": s["summary"]} for s in state["summaries"]]
    return {"comparison": agents.compare_papers(papers, state.get("cfg"))}


def _gaps_node(state: PipelineState) -> dict:
    papers = [{"title": s["title"], "summary": s["summary"]} for s in state["summaries"]]
    return {"gaps": agents.detect_gaps(papers, state.get("cfg"))}


# ---- 4. Report agent (sequential, last, waits for all) --------------------
def _report_node(state: PipelineState) -> dict:
    papers = [{"title": s["title"], "summary": s["summary"]} for s in state["summaries"]]
    return {"report": agents.generate_report(state["project_name"], papers, state.get("gaps", ""), state.get("cfg"))}


# ---- build & compile the graph --------------------------------------------
def _build():
    g = StateGraph(PipelineState)
    g.add_node("retrieve", _retrieve_node)
    g.add_node("summarize_one", _summarize_one)
    g.add_node("compare", _compare_node)
    g.add_node("gaps", _gaps_node)
    g.add_node("report", _report_node)

    g.add_edge(START, "retrieve")
    g.add_conditional_edges("retrieve", _fan_out, ["summarize_one"])  # fan-out per paper
    g.add_edge("summarize_one", "compare")   # join, then parallel compare + gaps
    g.add_edge("summarize_one", "gaps")
    g.add_edge("compare", "report")          # fan-in: report waits for both
    g.add_edge("gaps", "report")
    g.add_edge("report", END)
    return g.compile()


graph = _build()


def run_analysis(project_name: str, papers: list, cfg: dict | None = None) -> dict:
    """Run the full multi-agent analysis and return the final state."""
    return graph.invoke({"project_name": project_name, "papers": papers, "cfg": cfg, "summaries": []})
