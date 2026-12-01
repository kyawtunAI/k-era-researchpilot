# Using the App for FREE with Ollama — Simple Setup Guide

This guide is for users who want to run the AI **for free** on their own computer,
instead of using a paid cloud AI with your own API key. It uses **Ollama**, a free tool that
runs AI models locally.

> Who is this for? Anyone comfortable installing a program and typing one command.
> If that sounds like too much, just use the **Cloud API** option in the app instead
> (paste your own key from Gemini, OpenAI, OpenRouter, Groq, …).

---

## What you need
- A computer with **at least 8 GB of RAM** (16 GB is better).
- About **5 GB of free disk space** for the AI model.
- 10–15 minutes (mostly waiting for the download).

---

## Step 1 — Install Ollama (once)
1. Go to **https://ollama.com/download**
2. Download the version for your system (Windows / Mac / Linux).
3. Run the installer and follow the prompts.
4. After installing, Ollama runs quietly in the background (look for its icon in
   the taskbar / menu bar).

That's it — Ollama is now installed.

---

## Step 2 — Download an AI model (once)
1. Open a **terminal** (on Windows: press `Windows key`, type **cmd**, press Enter).
2. Type this command and press Enter:
   ```
   ollama pull llama3.2
   ```
   This downloads a small, fast AI model (~2 GB). Wait until it finishes.

3. (Optional — better quality) For smarter answers, download a bigger model:
   ```
   ollama pull qwen2.5:7b
   ```
   This is ~5 GB and needs ~8 GB RAM, but gives much better results.

> You can also install models **inside the app**: open the sidebar → the ✨ button
> next to the model list → click **Install** on any model. No terminal needed.

---

## Step 3 — Use it in the app
1. Make sure **Ollama is running** (its icon is in the taskbar).
2. In the app sidebar, under **AI Model**, click **Ollama** (Free · local).
   (The other option, **Cloud API**, is where you'd paste your own API key instead.)
3. Pick your model from the dropdown (e.g. `llama3.2` or `qwen2.5:7b`).
4. Done! Now Chat, Summaries, Comparison, Gaps and Reports all run **for free** on
   your computer.

> Your choice is saved to **your own account**, so it stays set next time you log in
> and never affects other users.

---

## Which model should I choose?
| Model | Size | Best for |
|-------|------|----------|
| `llama3.2` | ~2 GB | Fast, low-RAM computers |
| `qwen2.5:3b` | ~2 GB | Better quality, still light |
| `qwen2.5:7b` | ~5 GB | **Best quality** (needs ~8 GB RAM) |
| `llama3.1:8b` | ~5 GB | Strong all-round |

Bigger models = better answers but slower. Start with `llama3.2`; upgrade to
`qwen2.5:7b` if your computer can handle it.

---

## Common problems
| Problem | Fix |
|---------|-----|
| App says "Ollama request failed" | Ollama isn't running — open the Ollama app, then retry. |
| Answers are very slow | Normal for local AI. Use a smaller model, or switch to Cloud API. |
| "model not found" | You didn't download it yet — run `ollama pull <name>` or use the in-app Install button. |
| Out of memory / crash | Your model is too big for your RAM — use a smaller one (`llama3.2`). |

---

## Free (Ollama) vs Cloud API — quick comparison
| | Ollama (free) | Cloud API (your own key) |
|---|---|---|
| Cost | Free | You pay your own usage (most have a free tier) |
| Setup | Install Ollama + a model | Just paste your API key |
| Speed | Slower (uses your computer) | Fast |
| Quality | Good | Better |
| Internet | Not needed | Needed |
| Providers | Any Ollama model | Gemini, OpenAI, OpenRouter, Groq, or any OpenAI-compatible API |

**Tip:** Use **Ollama** if you want free and private; use **Cloud API** if you want the
easiest and fastest experience. You can switch anytime in the app sidebar.

> **Cloud API = bring your own key (BYOK).** You paste your own key, so you control
> your usage and cost — the app never charges you and never sees anyone else's key.
