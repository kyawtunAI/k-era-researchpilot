"""ChromaDB connection: a persistent client and the paper_chunks collection."""
import chromadb

from .config import settings

# Persistent client → data is saved to the CHROMA_PATH folder on disk.
client = chromadb.PersistentClient(path=settings.CHROMA_PATH)

# One collection holds every paper chunk + its embedding.
collection = client.get_or_create_collection(name="paper_chunks")


def add_chunks(chunks: list[dict]) -> int:
    """Store paper chunks. Each chunk: {id, text, paper_id, project_id, page}.

    Chroma auto-embeds the text with its default embedder (swap for BGE-M3 later).
    Returns the new total count in the collection.
    """
    collection.add(
        ids=[c["id"] for c in chunks],
        documents=[c["text"] for c in chunks],
        metadatas=[
            {"paper_id": c["paper_id"], "project_id": c["project_id"], "page": c.get("page", 0)}
            for c in chunks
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
