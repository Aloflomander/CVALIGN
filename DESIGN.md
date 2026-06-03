# CVALIGN — Design Document

## System Architecture

```
┌──────────────────┐     ┌──────────────────┐     ┌──────────────────┐
│   React + TW     │────▶│   FastAPI         │────▶│   SQLite         │
│   (Port 5173)    │     │   (Port 8000)     │     │   (cvalign.db)   │
│                  │     │                   │     │                  │
│ • Login/Signup   │     │ • JWT Auth        │     │ • Users          │
│ • Job Wizard     │     │ • RBAC            │     │ • Jobs           │
│ • Upload CVs     │     │ • File Processing │     │ • Candidates     │
│ • Dashboard      │     │ • RAG Pipeline    │     │ • Evaluations    │
│ • Admin Panel    │     │                   │     │                  │
└──────────────────┘     └────────┬──────────┘     └──────────────────┘
                                  │
                         ┌────────┴──────────┐
                         │                   │
                    ┌────▼─────┐       ┌─────▼────┐
                    │  FAISS   │       │  Gemini  │
                    │  Vectors │       │  LLM API │
                    └──────────┘       └──────────┘
```

## Tech Stack
| Layer        | Technology                    |
|-------------|-------------------------------|
| Frontend    | React 19 + Tailwind CSS v4    |
| Bundler     | Vite 8                        |
| Backend     | Python 3.12 + FastAPI         |
| Database    | SQLite (async via aiosqlite)  |
| Auth        | JWT (python-jose + passlib)   |
| Doc Parsing | PyMuPDF + python-docx         |
| Embeddings  | all-MiniLM-L6-v2              |
| Vectors     | FAISS (faiss-cpu)             |
| RAG         | LangChain + LangGraph         |
| LLM         | Google Gemini 1.5 Pro         |

## User Roles (RBAC)
- **Admin**: Full access — user management, all CRUD, evaluation, export
- **Hiring Manager**: Create/manage jobs, view stats, export CSV reports
- **Recruiter**: Upload CVs, trigger evaluations, add notes, filter candidates

## Key Design Decisions
1. **Local-first**: SQLite + local file storage for zero-setup dev experience
2. **Async throughout**: All database and LLM calls are async
3. **Lazy-loaded ML models**: Embedding model and LLM are loaded on first use
4. **Per-job vector stores**: Each job gets its own FAISS index for isolation
5. **Structured LLM output**: Gemini with Pydantic schema binding for guaranteed JSON
6. **Dark-mode glassmorphism**: Premium UI with Inter font, gradients, and micro-animations
