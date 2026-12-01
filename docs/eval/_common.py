"""Shared helpers for the evaluation scripts."""
import json
import os
import time
import urllib.error
import urllib.request
from pathlib import Path

BASE = os.environ.get("EVAL_BASE", "http://localhost:8000")
EMAIL = os.environ.get("EVAL_EMAIL", "kyaw@research.ai")
PASSWORD = os.environ.get("EVAL_PASSWORD", "admin123")
MODEL = os.environ.get("EVAL_MODEL", "qwen2.5:14b")

HERE = Path(__file__).resolve().parent
RESULTS = HERE / "results"
RESULTS.mkdir(exist_ok=True)


def _req(method, path, body=None, token=None):
    data = json.dumps(body).encode() if body is not None else None
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    req = urllib.request.Request(BASE + path, data=data, headers=headers, method=method)
    with urllib.request.urlopen(req, timeout=3600) as r:
        raw = r.read().decode()
        return json.loads(raw) if raw else None


def login():
    return _req("POST", "/auth/login", {"email": EMAIL, "password": PASSWORD})["access_token"]


def use_local_model(token):
    """Point the account at the local qwen model so every agent uses it."""
    info = _req("POST", "/llm", {"provider": "ollama", "model": MODEL}, token)
    print(f"[cfg] provider={info['provider']} model={info['model']}")
    return info


def get(path, token):
    return _req("GET", path, None, token)


def post(path, token, body=None):
    return _req("POST", path, body or {}, token)


def load_benchmark():
    with open(HERE / "benchmark.json", encoding="utf-8") as f:
        return json.load(f)


def save(name, obj):
    p = RESULTS / name
    with open(p, "w", encoding="utf-8") as f:
        json.dump(obj, f, indent=2, ensure_ascii=False)
    print(f"[saved] {p}")


class Timer:
    def __enter__(self):
        self.t = time.perf_counter(); return self
    def __exit__(self, *a):
        self.dt = time.perf_counter() - self.t
