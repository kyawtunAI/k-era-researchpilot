"""
ChromaDB demo for the AI Research Assistant.
Creates a local vector database, stores sample paper chunks,
and runs a semantic search — the core of RAG.

Run:  python chroma_demo.py
"""

import chromadb

# 1. Persistent client → saves the database to a ./chroma_db folder on disk.
#    (Use chromadb.Client() instead for in-memory / temporary.)
client = chromadb.PersistentClient(path="./chroma_db")

# 2. A "collection" is like a table, but for vectors.
collection = client.get_or_create_collection(name="paper_chunks")

# 3. Add sample chunks of text from research papers.
#    Chroma automatically turns each document into an embedding (vector).
#    Each chunk carries metadata that links it back to a paper in PostgreSQL.
collection.add(
    documents=[
        "CNN architectures like ResNet achieve high accuracy on chest X-ray classification.",
        "DenseNet improves feature reuse by connecting each layer to every other layer.",
        "Transformers use self-attention and outperform RNNs on many NLP tasks.",
        "Vision Transformers split an image into patches and apply attention to them.",
        "BioBERT is a transformer pre-trained on biomedical text for clinical NLP.",
    ],
    metadatas=[
        {"paper_id": 1, "project_id": 1, "page": 3},
        {"paper_id": 2, "project_id": 1, "page": 5},
        {"paper_id": 3, "project_id": 1, "page": 1},
        {"paper_id": 4, "project_id": 1, "page": 7},
        {"paper_id": 3, "project_id": 1, "page": 9},
    ],
    ids=["chunk_1", "chunk_2", "chunk_3", "chunk_4", "chunk_5"],
)

print("=" * 55)
print("Total chunks stored in ChromaDB:", collection.count())
print("=" * 55)

# 4. Semantic search — this is what the Retrieval agent does on the Chat page.
question = "How do transformer models work?"
results = collection.query(query_texts=[question], n_results=2)

print(f"\nQuestion: {question}\n")
print("Top matching chunks (most relevant paper text):")
for doc, meta in zip(results["documents"][0], results["metadatas"][0]):
    print(f"  - (paper {meta['paper_id']}, page {meta['page']}) {doc}")

print("\nDone. The ./chroma_db folder now holds your vector database.")
