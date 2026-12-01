"""PostgreSQL connection: SQLAlchemy engine, session factory and base class."""
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

from .config import settings


def _normalize(url: str) -> str:
    """Cloud providers (Render/Neon/Heroku) hand out 'postgres://' or
    'postgresql://'. SQLAlchemy 2.0 needs the driver spelt out, so force the
    psycopg2 dialect."""
    if url.startswith("postgres://"):
        url = "postgresql+psycopg2://" + url[len("postgres://"):]
    elif url.startswith("postgresql://"):
        url = "postgresql+psycopg2://" + url[len("postgresql://"):]
    return url


# The engine manages the pool of connections to PostgreSQL.
engine = create_engine(_normalize(settings.DATABASE_URL), pool_pre_ping=True)

# Each request gets its own session (unit of work).
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# All ORM models inherit from this Base.
Base = declarative_base()


def get_db():
    """FastAPI dependency: yields a session and always closes it."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
