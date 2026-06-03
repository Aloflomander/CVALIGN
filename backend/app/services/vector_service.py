"""
Vector service: FAISS index management for CV embeddings.
Handles chunking, embedding, indexing, and retrieval per job.
"""

import os
import json
import pickle
from pathlib import Path
from typing import Optional

from app.config import settings


class VectorService:
    """Manages per-job FAISS vector stores for CV text embeddings."""

    def __init__(self):
        self._embeddings = None
        self._stores: dict = {}  # job_id -> FAISS store

    @property
    def embeddings(self):
        """Lazy-load the embedding model."""
        if self._embeddings is None:
            from langchain_huggingface import HuggingFaceEmbeddings
            self._embeddings = HuggingFaceEmbeddings(
                model_name=settings.EMBEDDING_MODEL,
                model_kwargs={"device": "cpu"},
                encode_kwargs={"normalize_embeddings": True},
            )
        return self._embeddings

    def _get_store_path(self, job_id: int) -> Path:
        """Get the filesystem path for a job's vector store."""
        path = settings.vector_store_path / str(job_id)
        path.mkdir(parents=True, exist_ok=True)
        return path

    def index_candidate(self, job_id: int, candidate_id: int, text: str) -> int:
        """
        Chunk and index a candidate's CV text into the job's FAISS store.
        Returns the number of chunks created.
        """
        from langchain_text_splitters import RecursiveCharacterTextSplitter
        from langchain_community.vectorstores import FAISS

        # Chunk the text
        splitter = RecursiveCharacterTextSplitter(
            chunk_size=500,
            chunk_overlap=100,
            separators=["\n\n", "\n", ". ", " ", ""],
        )
        chunks = splitter.split_text(text)

        if not chunks:
            return 0

        # Add metadata to each chunk
        metadatas = [
            {
                "candidate_id": candidate_id,
                "chunk_index": i,
                "job_id": job_id,
            }
            for i in range(len(chunks))
        ]

        store_path = self._get_store_path(job_id)

        # Load existing store or create new one
        try:
            if (store_path / "index.faiss").exists():
                store = FAISS.load_local(
                    str(store_path),
                    self.embeddings,
                    allow_dangerous_deserialization=True,
                )
                store.add_texts(chunks, metadatas=metadatas)
            else:
                store = FAISS.from_texts(chunks, self.embeddings, metadatas=metadatas)
        except Exception:
            store = FAISS.from_texts(chunks, self.embeddings, metadatas=metadatas)

        # Save the store
        store.save_local(str(store_path))
        self._stores[job_id] = store

        return len(chunks)

    def query(self, job_id: int, query_text: str, k: int = 5) -> list[dict]:
        """
        Query the job's FAISS store for the most relevant CV chunks.
        Returns a list of dicts with 'content' and 'metadata' keys.
        """
        from langchain_community.vectorstores import FAISS

        store_path = self._get_store_path(job_id)

        # Load store if not cached
        if job_id not in self._stores:
            if not (store_path / "index.faiss").exists():
                return []
            try:
                self._stores[job_id] = FAISS.load_local(
                    str(store_path),
                    self.embeddings,
                    allow_dangerous_deserialization=True,
                )
            except Exception:
                return []

        store = self._stores[job_id]
        results = store.similarity_search_with_score(query_text, k=k)

        return [
            {
                "content": doc.page_content,
                "metadata": doc.metadata,
                "score": float(score),
            }
            for doc, score in results
        ]

    def get_candidate_chunks(self, job_id: int, candidate_id: int, query_text: str, k: int = 10) -> list[str]:
        """
        Get relevant chunks for a specific candidate against a query.
        Filters results to only include chunks from the specified candidate.
        """
        all_results = self.query(job_id, query_text, k=k * 3)
        candidate_chunks = [
            r["content"]
            for r in all_results
            if r["metadata"].get("candidate_id") == candidate_id
        ]
        return candidate_chunks[:k]


# Singleton instance
vector_service = VectorService()
