-- ============================================================
-- AI-Powered Research Assistant — FULL PostgreSQL setup
-- Multi-Agent RAG for Literature Review & Research Gap ID
-- Drops old tables, creates all 6 tables, adds sample data.
-- Safe to re-run (DROPs are ordered child-first with CASCADE).
-- ============================================================

-- 0. Clean slate
DROP TABLE IF EXISTS reports        CASCADE;
DROP TABLE IF EXISTS research_gaps  CASCADE;
DROP TABLE IF EXISTS summaries      CASCADE;
DROP TABLE IF EXISTS papers         CASCADE;
DROP TABLE IF EXISTS projects       CASCADE;
DROP TABLE IF EXISTS users          CASCADE;

-- 1. Users (login accounts)
CREATE TABLE users (
    id            SERIAL PRIMARY KEY,
    name          VARCHAR(255) NOT NULL,
    email         VARCHAR(255) UNIQUE NOT NULL,      -- used to log in
    password_hash VARCHAR(255) NOT NULL,             -- NEVER store plain passwords
    role          VARCHAR(20) DEFAULT 'student',     -- student | admin
    -- Per-user BYOK (bring-your-own-key) AI config — each user's own provider + key
    llm_provider  VARCHAR(20),                       -- 'ollama' | 'gemini' | 'openai'
    llm_api_key   TEXT,                              -- the user's own API key
    llm_base_url  VARCHAR(255),                      -- OpenAI-compatible endpoint (OpenAI/OpenRouter/Groq/…)
    llm_model     VARCHAR(100),                      -- chosen model name
    created_at    TIMESTAMP DEFAULT NOW()
);

-- 2. Projects (each belongs to a user)
CREATE TABLE projects (
    id              SERIAL PRIMARY KEY,
    user_id         INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name            VARCHAR(255) NOT NULL,
    status          VARCHAR(20) DEFAULT 'processing',   -- processing | completed
    comparison_text TEXT,                               -- cached AI comparison (Markdown)
    created_at      TIMESTAMP DEFAULT NOW()
);

-- 3. Papers (uploaded PDFs)
CREATE TABLE papers (
    id          SERIAL PRIMARY KEY,
    project_id  INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    filename    VARCHAR(255) NOT NULL,
    file_size   BIGINT,
    status      VARCHAR(20) DEFAULT 'uploading',    -- uploading | ready (indexed)
    raw_text    TEXT,                               -- extracted PDF text
    uploaded_at TIMESTAMP DEFAULT NOW()
);

-- 4. Summaries (one per paper)
CREATE TABLE summaries (
    id           SERIAL PRIMARY KEY,
    paper_id     INTEGER NOT NULL REFERENCES papers(id) ON DELETE CASCADE,
    summary_text TEXT,
    key_findings TEXT,
    created_at   TIMESTAMP DEFAULT NOW()
);

-- 5. Research gaps (across a project)
CREATE TABLE research_gaps (
    id          SERIAL PRIMARY KEY,
    project_id  INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    title       VARCHAR(255),
    description TEXT,
    confidence  VARCHAR(10),                        -- High | Medium | Low
    created_at  TIMESTAMP DEFAULT NOW()
);

-- 6. Reports (final literature review)
CREATE TABLE reports (
    id           SERIAL PRIMARY KEY,
    project_id   INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    content      TEXT,                              -- markdown body
    pdf_path     VARCHAR(512),                      -- exported PDF location
    generated_at TIMESTAMP DEFAULT NOW()
);

-- 7. Chat messages (one saved conversation per project — survives logout)
CREATE TABLE chat_messages (
    id         SERIAL PRIMARY KEY,
    project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    role       VARCHAR(10) NOT NULL,                  -- 'user' | 'assistant'
    content    TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Indexes on the foreign keys we filter on most
CREATE INDEX idx_projects_user    ON projects(user_id);
CREATE INDEX idx_papers_project   ON papers(project_id);
CREATE INDEX idx_summaries_paper  ON summaries(paper_id);
CREATE INDEX idx_gaps_project     ON research_gaps(project_id);
CREATE INDEX idx_reports_project  ON reports(project_id);
CREATE INDEX idx_chat_messages_project ON chat_messages(project_id);

-- ============================================================
-- SAMPLE DATA (so screenshots show real rows)
-- ============================================================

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

INSERT INTO summaries (paper_id, summary_text, key_findings) VALUES
  (1, 'Explores CNN architectures for disease detection in medical images.', 'High accuracy on chest X-ray benchmarks.'),
  (2, 'Comprehensive review of CNN architectures (ResNet, DenseNet).', 'Trade-offs between accuracy, speed, complexity.');

INSERT INTO research_gaps (project_id, title, description, confidence) VALUES
  (1, 'Limited Dataset Diversity', 'Most studies use public datasets only.', 'High'),
  (1, 'Lack of Multimodal Approaches', 'Few combine image, text and clinical data.', 'Medium');

INSERT INTO reports (project_id, content, pdf_path) VALUES
  (1, '# Literature Review\nSummary of deep learning methods...', './reports/project_1.pdf');

-- ------------------------------------------------------------
-- Verify (run after the above):
--   SELECT * FROM users;
--   SELECT * FROM projects;
--   SELECT * FROM papers;
-- ------------------------------------------------------------

-- ------------------------------------------------------------
-- NOTE: Paper text chunks + their embeddings are NOT stored here.
-- They live in ChromaDB as a collection called "paper_chunks":
--   { chunk_id, embedding(BGE-M3 vector), text,
--     metadata: { paper_id, project_id, page } }
-- The two stores join on metadata.paper_id = papers.id
-- ------------------------------------------------------------
