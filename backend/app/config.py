"""Application settings, loaded from the .env file."""
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    DATABASE_URL: str = "postgresql+psycopg2://postgres:postgres@localhost:5432/research_assistant"
    CHROMA_PATH: str = "./chroma_db"
    CORS_ORIGINS: str = "http://localhost:5173,http://localhost:5174"
    # Auth — change SECRET_KEY in production (.env)
    SECRET_KEY: str = "change-me-in-production-please"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 1 day

    # --- LLM provider switch ---------------------------------------------
    # "ollama" = free local model (no API cost) · "gemini" = Google API
    LLM_PROVIDER: str = "ollama"
    # Show the local-model (Ollama) options in the UI.
    # true  = self-hosted / local dev (default)
    # false = hosted cloud deployment (hide Ollama, use Gemini only)
    ENABLE_LOCAL_MODELS: bool = True
    # Ollama (local, free)
    OLLAMA_URL: str = "http://localhost:11434"
    OLLAMA_MODEL: str = "llama3.2"
    # Gemini (optional, only used when LLM_PROVIDER=gemini)
    GEMINI_API_KEY: str = ""
    GEMINI_MODEL: str = "gemini-2.0-flash"
    # OpenAI-compatible server default (OpenAI / Groq / OpenRouter / Together / …).
    # Used when LLM_PROVIDER="openai" and a user has not set their own key (BYOK).
    # For the public demo we point this at Groq's free, fast endpoint:
    #   OPENAI_BASE_URL=https://api.groq.com/openai/v1
    #   OPENAI_MODEL=llama-3.1-8b-instant
    OPENAI_API_KEY: str = ""
    OPENAI_BASE_URL: str = "https://api.openai.com/v1"
    OPENAI_MODEL: str = "gpt-4o-mini"

    # --- Embeddings ------------------------------------------------------
    # "local" = all-MiniLM via ChromaDB's built-in model (dev / big servers).
    # "jina"  = Jina's embedding API — no model loaded in the backend, so it
    #           runs in low memory (needed on small/free hosts like Render).
    EMBEDDING_PROVIDER: str = "local"
    JINA_API_KEY: str = ""
    JINA_MODEL: str = "jina-embeddings-v2-base-en"

    # --- LangSmith (observability for the LangGraph pipeline) ------------
    LANGSMITH_TRACING: bool = False
    LANGSMITH_API_KEY: str = ""
    LANGSMITH_PROJECT: str = "k-era-researchpilot"

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    @property
    def cors_origins_list(self) -> list[str]:
        return [o.strip() for o in self.CORS_ORIGINS.split(",") if o.strip()]


settings = Settings()

# Make LangSmith tracing work whether env comes from .env (local) or the host
# (Render). The langsmith SDK reads these from os.environ automatically, so the
# LangGraph pipeline is traced with no code changes in the agents.
import os  # noqa: E402

if settings.LANGSMITH_TRACING:
    os.environ["LANGSMITH_TRACING"] = "true"
    os.environ["LANGCHAIN_TRACING_V2"] = "true"  # legacy name, still honoured
    if settings.LANGSMITH_API_KEY:
        os.environ["LANGSMITH_API_KEY"] = settings.LANGSMITH_API_KEY
    os.environ["LANGSMITH_PROJECT"] = settings.LANGSMITH_PROJECT
