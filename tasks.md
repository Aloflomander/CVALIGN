# CVALIGN — Task Tracker

## Phase 0: Project Scaffolding
- [x] Create backend directory structure
- [x] Create `requirements.txt`
- [x] Create `.env.example` and `config.py`
- [x] Initialize frontend with Vite + React
- [x] Install frontend dependencies
- [x] Create `.gitignore`
- [x] Create `DESIGN.md`

## Phase 1: Backend — Database, Models, Auth
- [x] `database.py` — async SQLAlchemy engine
- [x] `models/user.py` — User ORM model
- [x] `models/job.py` — JobDescription ORM model
- [x] `models/candidate.py` — Candidate + EvaluationResult ORM
- [x] `schemas/auth.py` — Login/Signup Pydantic schemas
- [x] `schemas/user.py` — User management schemas
- [x] `core/security.py` — JWT + password hashing + RoleChecker
- [x] `core/dependencies.py` — get_db, get_current_user
- [x] `routers/auth.py` — signup, login, refresh, me
- [x] `main.py` — FastAPI app entry with CORS, lifespan
- [x] Alias endpoints `/auth/register` added to match mission requirements
- [x] Alias endpoint `/jobs/create` added to match mission requirements

## Phase 2: Frontend — Auth, Context, Layout, Routing
- [x] `index.css` — Tailwind + custom design system
- [x] `AuthContext.jsx` — Auth state management
- [x] `api/client.js` — Axios instance with JWT
- [x] `api/auth.js` — Login/signup API calls
- [x] `LoginPage.jsx` — Split-screen login
- [x] `SignupPage.jsx` — Registration form
- [x] `DashboardLayout.jsx` — Sidebar + header layout
- [x] `Sidebar.jsx` — Role-based navigation
- [x] `Header.jsx` — User info + logout
- [x] `App.jsx` — Router setup with protected routes
- [x] `DashboardPage.jsx` — Overview cards

## Phase 3: Backend — Job CRUD
- [x] `schemas/job.py` — Job Pydantic schemas
- [x] `routers/jobs.py` — Full CRUD endpoints

## Phase 4: Frontend — Job Management
- [x] `api/jobs.js` — Job API calls
- [x] `JobFormPage.jsx` — Multi-step wizard
- [x] `JobsPage.jsx` — Job listing with search/filter
- [x] `JobDetailPage.jsx` — Detail view with candidates

## Phase 5: Backend — File Upload & Text Extraction
- [x] `services/file_service.py` — PDF/DOCX extraction
- [x] `routers/candidates.py` — Upload & list endpoints
- [x] `schemas/candidate.py` — Candidate schemas

## Phase 6: Backend — RAG Pipeline
- [x] `services/vector_service.py` — FAISS indexing
- [x] `services/rag_service.py` — LangGraph evaluation pipeline
- [x] Evaluation endpoints in candidates router
- [x] Top-level `POST /evaluate/cv` endpoint (LangChain/LangGraph workflow direct invocation)

## Phase 7: Frontend — Candidate Dashboard
- [x] `api/candidates.js` — Candidate API calls
- [x] Upload zone (react-dropzone) in JobDetailPage
- [x] Sortable candidate table with score badges
- [x] Candidate detail modal with evaluation view

## Phase 8: Frontend — Admin
- [x] `AdminPage.jsx` — User management + stats
- [x] `routers/users.py` — Admin user CRUD

## Phase 9: Verification & Alignment
- [x] Test auth endpoints (register/login/signup)
- [x] Verify `POST /evaluate/cv` endpoint
- [x] E2E integration test between Vite dev server and FastAPI
