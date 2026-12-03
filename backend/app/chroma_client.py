"""ChromaDB connection: a persistent client and the paper_chunks collection."""
import chromadb

from .config import settings


def _embedding_function():
    """Pick how chunks are embedded.

    - "jina": call Jina's embedding API, so NO model is loaded in the backend
      process. This keeps memory low enough for small/free hosts (Render 512 MB),
      where loading the local model while embedding a big PDF causes an
      out-of-memory crash.
    - "local" (default): ChromaDB's built-in all-MiniLM model — fine for dev or
      hosts with more RAM. Returning None makes ChromaDB use its default.
    """
    if settings.EMBEDDING_PROVIDER == "jina" and settings.JINA_API_KEY:
        from chromadb.utils import embedding_functions as ef
        return ef.JinaEmbeddingFunction(api_key=settings.JINA_API_KEY, model_name=settings.JINA_MODEL)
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
    # Add in small batches so embedding never spikes memory (and so we stay
    # within the embedding API's per-request limits).
    batch_size = 64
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
