"""ChromaDB connection: a persistent client and the paper_chunks collection."""
import json
import time
import urllib.request

import chromadb

from .config import settings


class JinaEmbedder:
    """Embed text via Jina's API — no model loaded in the backend process, so it
    runs in low memory (needed on small/free hosts like Render's 512 MB tier).

    We use our own HTTP call (ChromaDB's built-in JinaEmbeddingFunction has a
    too-short timeout and fails on Jina's slow cold-start calls). Includes a
    generous timeout and retry with backoff.
    """

    def __init__(self, api_key: str, model: str):
        self.api_key = api_key
        self.model = model

    def name(self) -> str:  # chromadb asks for this
        return "jina-api"

    def _embed(self, texts: list[str]) -> list[list[float]]:
        body = json.dumps({"model": self.model, "input": texts}).encode()
        last = None
        for attempt in range(3):
            try:
                req = urllib.request.Request(
                    "https://api.jina.ai/v1/embeddings", data=body,
                    headers={"Authorization": f"Bearer {self.api_key}", "Content-Type": "application/json"},
                )
                with urllib.request.urlopen(req, timeout=90) as r:
                    d = json.loads(r.read())
                return [item["embedding"] for item in d["data"]]
            except Exception as e:  # noqa: BLE001
                last = e
                time.sleep(2 * (attempt + 1))
        raise RuntimeError(f"Jina embedding failed after retries: {last}")

    def __call__(self, input: list[str]) -> list[list[float]]:  # chromadb interface
        out: list[list[float]] = []
        batch = 100  # fewer round-trips = faster on slow hosts
        for i in range(0, len(input), batch):
            out.extend(self._embed(input[i:i + batch]))
        return out


def _embedding_function():
    """"jina" → Jina API (low memory); "local" (default) → ChromaDB's built-in
    all-MiniLM model (fine for dev / hosts with more RAM; None = the default)."""
    if settings.EMBEDDING_PROVIDER == "jina" and settings.JINA_API_KEY:
        return JinaEmbedder(settings.JINA_API_KEY, settings.JINA_MODEL)
    return None


# Persistent client → data is saved to the CHROMA_PATH folder on disk.
client = chromadb.PersistentClient(path=settings.CHROMA_PATH)

# One collection holds every paper chunk + its embedding.
collection = client.get_or_create_collection(name="paper_chunks", embedding_function=_embedding_function())


def add_chunks(chunks: list[dict]) -> int:
    """Store paper chunks. Each chunk: {id, text, paper_id, project_id, page}.

    Chroma auto-embeds the text with its default embedder (swap for BGE-M3 later).
    Returns the new total count in the collection.
    """
    # Add in batches so embedding never spikes memory (and so we stay within
    # the embedding API's per-request limits).
    batch_size = 100
    for i in range(0, len(chunks), batch_size):
        batch = chunks[i:i + batch_size]
        collection.add(
            ids=[c["id"] for c in batch],
            documents=[c["text"] for c in batch],
            metadatas=[
                {"paper_id": c["paper_id"], "project_id": c["project_id"], "page": c.get("page", 0)}
                for c in batch
            ],
        )
    return collection.count()


def search(query: str, n_results: int = 3, project_id: int | None = None) -> list[dict]:
    """Semantic search — the Retrieval agent's core operation."""
    where = {"project_id": project_id} if project_id is not None else None
    res = collection.query(query_texts=[query], n_results=n_results, where=where)
    out = []
    docs = res.get("documents", [[]])[0]
    metas = res.get("metadatas", [[]])[0]
    for doc, meta in zip(docs, metas):
        out.append({"text": doc, **meta})
    return out


def delete_by_project(project_id: int) -> None:
    """Remove all chunks belonging to a project (used when deleting it)."""
    collection.delete(where={"project_id": project_id})


def delete_by_paper(paper_id: int) -> None:
    """Remove all chunks belonging to a single paper (used when deleting it)."""
    collection.delete(where={"paper_id": paper_id})


def count() -> int:
    return collection.count()
