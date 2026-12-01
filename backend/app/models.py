"""SQLAlchemy ORM models — one class per PostgreSQL table.

Tables are created automatically on startup (see main.py: Base.metadata.create_all),
so a fresh database needs no manual migration step.
"""
from datetime import datetime

from sqlalchemy import (
    BigInteger, Column, DateTime, ForeignKey, Integer, String, Text, func,
)
from sqlalchemy.orm import relationship

from .database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    email = Column(String(255), unique=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    role = Column(String(20), default="student")
    # Per-user BYOK (bring-your-own-key) AI config. Each user stores their own
    # provider + key, so the app never pays for anyone's usage.
    llm_provider = Column(String(20))     # "ollama" | "gemini" | "openai"
    llm_api_key = Column(Text)            # the user's own API key
    llm_base_url = Column(String(255))    # OpenAI-compatible endpoint (OpenAI/OpenRouter/Groq/…)
    llm_model = Column(String(100))       # chosen model name
    created_at = Column(DateTime, server_default=func.now())

    projects = relationship("Project", back_populates="user", cascade="all, delete-orphan")


class Project(Base):
    __tablename__ = "projects"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    name = Column(String(255), nullable=False)
    status = Column(String(20), default="processing")
    comparison_text = Column(Text)   # cached AI comparison table (Markdown)
    created_at = Column(DateTime, server_default=func.now())

    user = relationship("User", back_populates="projects")
    papers = relationship("Paper", back_populates="project", cascade="all, delete-orphan")
    gaps = relationship("ResearchGap", back_populates="project", cascade="all, delete-orphan")
    reports = relationship("Report", back_populates="project", cascade="all, delete-orphan")
    messages = relationship("ChatMessage", back_populates="project", cascade="all, delete-orphan")


class Paper(Base):
    __tablename__ = "papers"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id", ondelete="CASCADE"), nullable=False)
    filename = Column(String(255), nullable=False)
    file_size = Column(BigInteger)
    status = Column(String(20), default="uploading")
    raw_text = Column(Text)
    uploaded_at = Column(DateTime, server_default=func.now())

    project = relationship("Project", back_populates="papers")
    summaries = relationship("Summary", back_populates="paper", cascade="all, delete-orphan")


class Summary(Base):
    __tablename__ = "summaries"

    id = Column(Integer, primary_key=True, index=True)
    paper_id = Column(Integer, ForeignKey("papers.id", ondelete="CASCADE"), nullable=False)
    summary_text = Column(Text)
    key_findings = Column(Text)
    created_at = Column(DateTime, server_default=func.now())

    paper = relationship("Paper", back_populates="summaries")


class ResearchGap(Base):
    __tablename__ = "research_gaps"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id", ondelete="CASCADE"), nullable=False)
    title = Column(String(255))
    description = Column(Text)
    confidence = Column(String(10))
    created_at = Column(DateTime, server_default=func.now())

    project = relationship("Project", back_populates="gaps")


class ChatMessage(Base):
    """One chat message in a project's conversation (persisted so history survives logout)."""
    __tablename__ = "chat_messages"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True)
    role = Column(String(10), nullable=False)   # "user" | "assistant"
    content = Column(Text, nullable=False)
    created_at = Column(DateTime, server_default=func.now())

    project = relationship("Project", back_populates="messages")


class Report(Base):
    __tablename__ = "reports"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id", ondelete="CASCADE"), nullable=False)
    content = Column(Text)
    pdf_path = Column(String(512))
    generated_at = Column(DateTime, server_default=func.now())

    project = relationship("Project", back_populates="reports")
