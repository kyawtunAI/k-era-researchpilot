"""PDF ingestion: extract text and split it into overlapping chunks."""
from io import BytesIO

from pypdf import PdfReader


def _sanitize(text: str) -> str:
    """Drop characters that break downstream storage/tokenisers.

    Two real failure modes seen with academic PDFs:
      1. Lone UTF-16 surrogate halves (e.g. \\uD835 from mathematical alphanumeric
         symbols) — not valid UTF-8, make ChromaDB's embedder raise
         "TextInputSequence must be str".
      2. NUL (0x00) and other C0 control bytes — PostgreSQL text columns reject NUL
         ("A string literal cannot contain NUL characters").
    We strip both, keeping tab/newline/carriage-return.
    """
    if not text:
        return text
    # remove lone surrogates (invalid UTF-8)
    text = text.encode("utf-8", "ignore").decode("utf-8", "ignore")
    # remove NUL and other C0 control chars except \t \n \r
    text = text.translate({c: None for c in range(0x20) if c not in (0x09, 0x0A, 0x0D)})
    return text


def extract_text(data: bytes) -> str:
    """Pull all text out of a PDF file (given as bytes)."""
    reader = PdfReader(BytesIO(data))
    parts = [(page.extract_text() or "") for page in reader.pages]
    return _sanitize("\n".join(parts).strip())


def chunk_text(text: str, words_per_chunk: int = 200, overlap: int = 40) -> list[str]:
    """Split text into overlapping word windows so context is preserved."""
    words = text.split()
    if not words:
        return []
    chunks, i = [], 0
    step = max(1, words_per_chunk - overlap)
    while i < len(words):
        chunks.append(" ".join(words[i:i + words_per_chunk]))
        i += step
    return chunks
