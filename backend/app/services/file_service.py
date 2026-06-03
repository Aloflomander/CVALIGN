"""
File service: Extract text content from PDF and DOCX files.
Uses PyMuPDF for PDFs and python-docx for Word documents.
"""

import os
import re
from pathlib import Path


def extract_text(file_path: str) -> str:
    """
    Extract text from a PDF or DOCX file.
    Auto-detects format based on file extension.
    Returns cleaned, whitespace-normalized text.
    """
    ext = Path(file_path).suffix.lower()

    if ext == ".pdf":
        return _extract_pdf(file_path)
    elif ext in (".docx", ".doc"):
        return _extract_docx(file_path)
    else:
        raise ValueError(f"Unsupported file format: {ext}. Only .pdf and .docx are supported.")


def _extract_pdf(file_path: str) -> str:
    """Extract text from a PDF file using PyMuPDF."""
    import fitz  # PyMuPDF

    doc = fitz.open(file_path)
    text_parts = []

    for page_num in range(len(doc)):
        page = doc[page_num]
        text = page.get_text("text")
        if text.strip():
            text_parts.append(text)

    doc.close()

    raw_text = "\n".join(text_parts)
    return _clean_text(raw_text)


def _extract_docx(file_path: str) -> str:
    """Extract text from a DOCX file using python-docx."""
    import docx

    doc = docx.Document(file_path)
    text_parts = []

    for paragraph in doc.paragraphs:
        if paragraph.text.strip():
            text_parts.append(paragraph.text)

    # Also extract from tables
    for table in doc.tables:
        for row in table.rows:
            row_text = " | ".join(cell.text.strip() for cell in row.cells if cell.text.strip())
            if row_text:
                text_parts.append(row_text)

    raw_text = "\n".join(text_parts)
    return _clean_text(raw_text)


def _clean_text(text: str) -> str:
    """Clean and normalize extracted text."""
    # Remove excessive whitespace
    text = re.sub(r'\n{3,}', '\n\n', text)
    text = re.sub(r' {2,}', ' ', text)
    # Remove non-printable characters (keep basic ASCII and common unicode)
    text = re.sub(r'[^\x20-\x7E\n\r\t\u00A0-\u024F]', '', text)
    return text.strip()


def extract_candidate_name(text: str, filename: str) -> str:
    """
    Attempt to extract the candidate's name from the CV text.
    Falls back to the filename (minus extension) if extraction fails.
    """
    # Heuristic: The first non-empty line is often the candidate's name
    lines = [line.strip() for line in text.split('\n') if line.strip()]

    if lines:
        first_line = lines[0]
        # Check if it looks like a name (2-5 words, no special chars like @ or http)
        words = first_line.split()
        if 1 <= len(words) <= 5 and not any(c in first_line for c in ['@', 'http', ':', '|', '/']):
            return first_line

    # Fallback to filename
    name = Path(filename).stem
    # Clean up filename: replace underscores/hyphens with spaces
    name = re.sub(r'[_\-]+', ' ', name)
    # Remove common prefixes/suffixes
    name = re.sub(r'(?i)(resume|cv|curriculum.vitae)', '', name).strip()
    return name or "Unknown Candidate"
