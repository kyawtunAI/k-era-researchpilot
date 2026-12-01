"""LLM provider layer — one function, any provider (BYOK).

Each user brings their OWN key. Three back ends are supported:
  - "ollama"  → a local model via Ollama (FREE, no API cost) — for self-hosting.
  - "gemini"  → Google Gemini (the user's own Google API key).
  - "openai"  → ANY OpenAI-compatible API (OpenAI, OpenRouter, Groq, Together,
                Mistral, DeepSeek, a local server…). The user gives a base URL +
                key + model, so effectively *any* LLM key works.

The rest of the app calls generate(prompt, system, cfg) with the current user's
config, so swapping providers is per-user and needs no server change.

A "cfg" is a plain dict: {provider, api_key, base_url, model}.
"""
import json
import threading
import urllib.error
import urllib.request

from .config import settings


class LLMError(RuntimeError):
    pass


# ---- Per-user config resolution -------------------------------------------
def resolve_cfg(user=None) -> dict:
    """Build the effective LLM config for a user.

    Uses the user's stored BYOK fields; falls back to the server defaults in
    .env when a field is missing (so a fresh user / self-host still works).
    Duck-typed on `user` so this module needn't import the ORM model.
    """
    provider = (getattr(user, "llm_provider", None) or settings.LLM_PROVIDER or "ollama").lower()
    api_key = getattr(user, "llm_api_key", None) or ""
    base_url = getattr(user, "llm_base_url", None) or ""
    model = getattr(user, "llm_model", None) or ""

    if provider == "ollama":
        base_url = base_url or settings.OLLAMA_URL
        model = model or settings.OLLAMA_MODEL
    elif provider == "gemini":
        api_key = api_key or settings.GEMINI_API_KEY
        model = model or settings.GEMINI_MODEL
    elif provider == "openai":
        # Fall back to the server default (e.g. Groq) when the user has no BYOK key.
        api_key = api_key or settings.OPENAI_API_KEY
        base_url = base_url or settings.OPENAI_BASE_URL or "https://api.openai.com/v1"
        model = model or settings.OPENAI_MODEL or "gpt-4o-mini"
    return {"provider": provider, "api_key": api_key, "base_url": base_url, "model": model}


def provider_info(cfg: dict | None = None) -> dict:
    """UI-facing description of a config (never leaks the raw key)."""
    cfg = cfg or resolve_cfg(None)
    p = cfg["provider"]
    return {
        "provider": p,
        "model": cfg["model"],
        "base_url": cfg.get("base_url", ""),
        "cost": "free-local" if p == "ollama" else "your-api-key",
        # ollama needs no key; cloud providers report whether the user set one.
        "key_set": True if p == "ollama" else bool(cfg.get("api_key")),
        "ollama_model": cfg["model"] if p == "ollama" else settings.OLLAMA_MODEL,
        "local_enabled": settings.ENABLE_LOCAL_MODELS,
    }


# ---- Local Ollama model management (server-side, self-host only) ----------
def list_ollama_models() -> list[str]:
    """Return the names of models installed in the local Ollama."""
    try:
        req = urllib.request.Request(settings.OLLAMA_URL.rstrip("/") + "/api/tags")
        with urllib.request.urlopen(req, timeout=10) as r:
            data = json.loads(r.read().decode("utf-8"))
        return sorted(m["name"] for m in data.get("models", []))
    except Exception:  # noqa: BLE001
        return []


_pull_status: dict[str, dict] = {}


def pull_model(name: str) -> None:
    """Download an Ollama model in the background, tracking progress."""
    _pull_status[name] = {"status": "starting", "percent": 0}

    def worker():
        try:
            body = json.dumps({"name": name, "stream": True}).encode("utf-8")
            req = urllib.request.Request(
                settings.OLLAMA_URL.rstrip("/") + "/api/pull",
                data=body, headers={"Content-Type": "application/json"},
            )
            with urllib.request.urlopen(req, timeout=3600) as r:
                for line in r:
                    line = line.strip()
                    if not line:
                        continue
                    d = json.loads(line.decode("utf-8"))
                    st = d.get("status", "")
                    total, comp = d.get("total"), d.get("completed")
                    pct = int(comp / total * 100) if total and comp else _pull_status[name].get("percent", 0)
                    _pull_status[name] = {"status": st, "percent": pct}
                    if st == "success":
                        _pull_status[name] = {"status": "success", "percent": 100}
        except Exception as e:  # noqa: BLE001
            _pull_status[name] = {"status": "error", "percent": 0, "error": str(e)}

    threading.Thread(target=worker, daemon=True).start()


def pull_status(name: str) -> dict:
    return _pull_status.get(name, {"status": "unknown", "percent": 0})


# ---- Ollama (local, free) -------------------------------------------------
def _ollama(system: str, prompt: str, cfg: dict) -> str:
    model = cfg.get("model") or settings.OLLAMA_MODEL
    base = (cfg.get("base_url") or settings.OLLAMA_URL).rstrip("/")
    body = {
        "model": model,
        "prompt": f"{system}\n\n{prompt}" if system else prompt,
        "stream": False,
    }
    req = urllib.request.Request(
        base + "/api/generate",
        data=json.dumps(body).encode("utf-8"),
        headers={"Content-Type": "application/json"},
    )
    try:
        # Local models can be slow on large prompts (e.g. a report over many papers),
        # so allow a generous timeout — cloud providers are fast and finish well within it.
        with urllib.request.urlopen(req, timeout=900) as r:
            return json.loads(r.read().decode("utf-8")).get("response", "").strip()
    except Exception as e:  # noqa: BLE001
        raise LLMError(
            f"Ollama request failed ({e}). Is Ollama running and is the model "
            f"'{model}' pulled? Try: ollama run {model}"
        )


# ---- Gemini (user's own Google key) ---------------------------------------
def _gemini(system: str, prompt: str, cfg: dict) -> str:
    try:
        import google.generativeai as genai
    except ImportError:
        raise LLMError("google-generativeai is not installed. Run: pip install google-generativeai")
    key = cfg.get("api_key")
    if not key:
        raise LLMError("No Gemini API key set. Add your own key in the AI settings.")
    genai.configure(api_key=key)
    model = genai.GenerativeModel(cfg.get("model") or settings.GEMINI_MODEL, system_instruction=system or None)
    return model.generate_content(prompt).text.strip()


# ---- OpenAI-compatible (OpenAI / OpenRouter / Groq / Together / …) ---------
def _openai_compatible(system: str, prompt: str, cfg: dict) -> str:
    base = (cfg.get("base_url") or "").rstrip("/")
    if not base:
        raise LLMError("No API base URL set for this provider.")
    if not cfg.get("api_key"):
        raise LLMError("No API key set. Add your own key in the AI settings.")
    messages = []
    if system:
        messages.append({"role": "system", "content": system})
    messages.append({"role": "user", "content": prompt})
    body = json.dumps({
        "model": cfg["model"],
        "messages": messages,
        "temperature": 0.3,
    }).encode("utf-8")
    req = urllib.request.Request(
        base + "/chat/completions",
        data=body,
        headers={
            "Content-Type": "application/json",
            "Authorization": f"Bearer {cfg['api_key']}",
            # Some providers sit behind Cloudflare, which blocks the default
            # "Python-urllib" User-Agent (403 / error 1010). Send a real one.
            "User-Agent": "K-Era-ResearchPilot/1.0",
            # OpenRouter likes these; harmless elsewhere.
            "HTTP-Referer": "https://research-assistant.app",
            "X-Title": "K-Era ResearchPilot",
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=180) as r:
            data = json.loads(r.read().decode("utf-8"))
        return data["choices"][0]["message"]["content"].strip()
    except urllib.error.HTTPError as e:  # noqa: BLE001
        detail = e.read().decode("utf-8", errors="ignore")[:300]
        raise LLMError(f"API request failed ({e.code}). {detail}")
    except Exception as e:  # noqa: BLE001
        raise LLMError(f"API request failed: {e}")


# ---- Public API -----------------------------------------------------------
def generate(prompt: str, system: str = "", cfg: dict | None = None) -> str:
    """Generate text with the given user's config (falls back to server default)."""
    cfg = cfg or resolve_cfg(None)
    provider = cfg["provider"]
    if provider == "gemini":
        return _gemini(system, prompt, cfg)
    if provider == "openai":
        return _openai_compatible(system, prompt, cfg)
    return _ollama(system, prompt, cfg)
