"""Scenario 1 — Model comparison. Run the same 25 RAG questions through the full system
on three local model sizes and record answers + latency. Retrieval is identical for all
(same index), so any difference comes from the model. Correctness/faithfulness graded after.
"""
from _common import Timer, get, load_benchmark, login, post

MODELS = ["qwen2.5:3b", "qwen2.5:7b", "qwen2.5:14b"]


def set_model(token, model):
    info = post("/llm", token, {"provider": "ollama", "model": model})
    print(f"[cfg] model set to {info['model']}")


def main():
    token = login()
    b = load_benchmark()
    pid = b["project_id"]
    results = {}
    for model in MODELS:
        set_model(token, model)
        answers, times = [], []
        for it in b["questions"]:
            with Timer() as t:
                r = post("/chat", token, {"project_id": pid, "message": it["q"]})
            times.append(t.dt)
            answers.append({"q": it["q"], "expected": it.get("answer", ""),
                            "answer": r.get("answer", ""),
                            "source_paper_ids": [s.get("paper_id") for s in r.get("sources", [])]})
        avg = round(sum(times) / len(times), 1)
        results[model] = {"avg_latency_s": avg, "answers": answers}
        print(f"  {model}: avg latency {avg}s over {len(answers)} questions")
    from _common import save
    save("scenario1_models.json", results)


if __name__ == "__main__":
    main()
