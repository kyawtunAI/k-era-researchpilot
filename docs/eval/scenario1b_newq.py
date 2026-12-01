"""Run only the NEW questions (index 25+) through the three models, so we can extend the
model-comparison from 25 to 45 questions without re-running the first 25.
"""
from _common import get, load_benchmark, login, post, save

MODELS = ["qwen2.5:3b", "qwen2.5:7b", "qwen2.5:14b"]


def main():
    token = login()
    b = load_benchmark()
    pid = b["project_id"]
    newq = b["questions"][25:]   # the 20 added questions
    print(f"Running {len(newq)} new questions x {len(MODELS)} models")
    results = {}
    for model in MODELS:
        post("/llm", token, {"provider": "ollama", "model": model})
        answers = []
        for it in newq:
            r = post("/chat", token, {"project_id": pid, "message": it["q"]})
            answers.append({"q": it["q"], "expected": it.get("answer", ""),
                            "answer_key": it.get("answer_key", []), "answer": r.get("answer", "")})
        results[model] = answers
        print(f"  {model}: done")
    save("scenario1b_newq.json", results)


if __name__ == "__main__":
    main()
