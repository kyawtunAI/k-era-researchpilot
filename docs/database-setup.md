# Database Setup Guide (Windows 11)
For the **"demonstrate the database running on a machine"** deliverable.

You need **PostgreSQL** (required — structured data). **ChromaDB** is optional for
this design phase but nice to show, since it proves the RAG/vector side works too.

---

## PART 1 — PostgreSQL (required)

### Step 1. Install PostgreSQL
1. Download the Windows installer: https://www.postgresql.org/download/windows/
   (click "Download the installer" → EDB).
2. Run it. During setup:
   - Keep default components (PostgreSQL Server + **pgAdmin 4** + Command Line Tools).
   - Set a password for the `postgres` user — **remember it** (e.g. `admin123`).
   - Keep the default port **5432**.
3. Finish. PostgreSQL now runs as a Windows service automatically.

### Step 2. Create your database
**Using pgAdmin (GUI — easiest for screenshots):**
1. Open **pgAdmin 4** from the Start menu.
2. Enter your `postgres` password.
3. Left panel → expand *Servers → PostgreSQL*.
4. Right-click **Databases → Create → Database…**
5. Name it `research_assistant` → Save.

### Step 3. Create the tables
1. Click your new `research_assistant` database.
2. Top menu → **Tools → Query Tool**.
3. Open the file `docs/schema.sql` (from this project), copy all of it into the
   query editor, and click **Run** (▶ or F5).
4. You should see "Query returned successfully". The 7 tables are now created
   (users, projects, papers, summaries, research_gaps, reports, chat_messages).

### Step 4. Insert sample data (so screenshots aren't empty)
Paste this into the Query Tool and Run:
```sql
-- Create a user first (projects now belong to a user).
-- NOTE: password_hash is a placeholder here; the real app stores a bcrypt hash.
INSERT INTO users (name, email, password_hash, role) VALUES
  ('Kyaw Tun Nay', 'kyawtunnay2000@gmail.com', 'demo_hash', 'student');

INSERT INTO projects (user_id, name, status) VALUES
  (1, 'Deep Learning for Medical Image Analysis', 'completed'),
  (1, 'Transformer in NLP', 'completed'),
  (1, 'Fake News Detection', 'processing');

INSERT INTO papers (project_id, filename, file_size, status) VALUES
  (1, 'Paper_1_DeepLearning.pdf', 2361344, 'ready'),
  (1, 'Paper_2_CNN_Review.pdf',   1887436, 'ready'),
  (1, 'Paper_3_Transformer.pdf',  2204672, 'ready');

INSERT INTO research_gaps (project_id, title, description, confidence) VALUES
  (1, 'Limited Dataset Diversity', 'Most studies use public datasets only.', 'High'),
  (1, 'Lack of Multimodal Approaches', 'Few combine image, text and clinical data.', 'Medium');
```

### Step 5. Prove it works (the screenshots for your slide)
Run these one at a time and screenshot the results:
```sql
SELECT * FROM projects;
SELECT * FROM papers;
SELECT * FROM research_gaps;
```
Also screenshot the **left panel tree** showing
`research_assistant → Schemas → public → Tables` with all 7 tables listed.

**Terminal alternative (also good for a screenshot):**
```powershell
# open the SQL shell, then:
psql -U postgres -d research_assistant
\dt                      -- lists all tables
SELECT * FROM projects;  -- shows the rows
\q                       -- quit
```

---

## PART 2 — ChromaDB (optional, but impressive)

ChromaDB is a Python library, so you just need Python — no separate server install.

### Step 1. Install
```powershell
pip install chromadb
```

### Step 2. Create a collection + add sample chunks
Save this as `docs/chroma_demo.py` and run `python docs/chroma_demo.py`:
```python
import chromadb

# Persistent local database (creates a ./chroma_db folder)
client = chromadb.PersistentClient(path="./chroma_db")

# A "collection" is like a table for vectors
collection = client.get_or_create_collection(name="paper_chunks")

# Add a few sample paper chunks (Chroma auto-embeds the text for the demo)
collection.add(
    documents=[
        "CNN architectures like ResNet achieve high accuracy on chest X-ray classification.",
        "Transformers use self-attention and outperform RNNs on NLP tasks.",
        "Vision Transformers split an image into patches and apply attention."
    ],
    metadatas=[
        {"paper_id": 1, "project_id": 1, "page": 3},
        {"paper_id": 3, "project_id": 1, "page": 1},
        {"paper_id": 4, "project_id": 1, "page": 7},
    ],
    ids=["chunk_1", "chunk_2", "chunk_3"],
)

print("Total chunks stored:", collection.count())

# Semantic search — the heart of RAG
results = collection.query(
    query_texts=["How do transformers work?"],
    n_results=2,
)
print("\nTop matches for 'How do transformers work?':")
for doc in results["documents"][0]:
    print(" -", doc)
```

### Step 3. Prove it works (screenshot)
Running the script prints:
- `Total chunks stored: 3`
- the 2 most relevant chunks for the query

Screenshot that terminal output. It demonstrates the **vector store + semantic
search** working — exactly what powers the Chat page.

---

## What to put on your "Database Running" slide
1. pgAdmin screenshot: the table tree + a `SELECT * FROM projects;` result.
2. (Optional) Terminal screenshot of the ChromaDB script output.
3. One caption: *"PostgreSQL stores structured records; ChromaDB stores paper
   embeddings for semantic retrieval. Both running locally on my machine."*

---

## Quick reference — which DB stores what
| Data | Stored in |
|------|-----------|
| Projects, papers, summaries, gaps, reports, chat history | **PostgreSQL** |
| Paper text chunks + embeddings (for search) | **ChromaDB** |
| They link via | `paper_id` |
