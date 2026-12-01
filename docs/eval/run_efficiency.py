"""Efficiency — response time per agent (averaged). Cost per query = $0 (local model)."""
from _common import Timer, load_benchmark, login, post, save, use_local_model

REPEATS = 1   # local 14B model is slow; one timed pass per agent


def timed(fn):
    times = []
    for _ in range(REPEATS):
        with Timer() as t:
            fn()
        times.append(t.dt)
    return round(sum(times) / len(times), 2)


def main():
    token = login()
    use_local_model(token)
    bench = load_benchmark()
    pid = bench["project_id"]
    q = bench["questions"][0]["q"] if bench.get("questions") else "Summarize the papers."

    print("Timing agents (this runs the local model several times — be patient)…")
    res = {
        "model": bench.get("model", "qwen2.5:14b"),
        "repeats": REPEATS,
        "chat_s": timed(lambda: post("/chat", token, {"project_id": pid, "message": q})),
        "summarize_all_s": timed(lambda: post(f"/projects/{pid}/summarize?force=true", token)),
        "compare_s": timed(lambda: post(f"/projects/{pid}/compare", token)),
        "gaps_s": timed(lambda: post(f"/projects/{pid}/gaps?force=true", token)),
        "report_s": timed(lambda: post(f"/projects/{pid}/report?force=true", token)),
        "cost_per_query_usd": 0.0,   # local model — no API cost
    }
    for k, v in res.items():
        print(f"  {k}: {v}")
    save("efficiency.json", res)


if __name__ == "__main__":
    main()
