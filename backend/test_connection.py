"""Quick check that both databases connect. Run:  python test_connection.py

Screenshot the output for the 'database running' proof in your slides.
"""
from sqlalchemy import text

from app.database import engine
from app import chroma_client


def main():
    print("=" * 50)
    # PostgreSQL
    try:
        with engine.connect() as conn:
            version = conn.execute(text("SELECT version();")).scalar()
            tables = conn.execute(text(
                "SELECT table_name FROM information_schema.tables "
                "WHERE table_schema='public' ORDER BY table_name;"
            )).scalars().all()
            projects = conn.execute(text("SELECT count(*) FROM projects;")).scalar()
        print("PostgreSQL : CONNECTED")
        print("  version  :", version.split(",")[0])
        print("  tables   :", ", ".join(tables))
        print("  projects :", projects, "rows")
    except Exception as e:
        print("PostgreSQL : FAILED ->", e)

    print("-" * 50)
    # ChromaDB
    try:
        print("ChromaDB   : CONNECTED")
        print("  chunks   :", chroma_client.count())
    except Exception as e:
        print("ChromaDB   : FAILED ->", e)
    print("=" * 50)


if __name__ == "__main__":
    main()
