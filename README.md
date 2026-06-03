# CVALIGN — RAG-Powered CV Evaluation & Ranking Platform

<div align="center">
  <img src="https://img.shields.io/badge/FastAPI-0.115+-009688?style=for-the-badge&logo=fastapi&logoColor=white" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black" />
  <img src="https://img.shields.io/badge/Python-3.12-3776AB?style=for-the-badge&logo=python&logoColor=white" />
  <img src="https://img.shields.io/badge/Google_Gemini-API-4285F4?style=for-the-badge&logo=google&logoColor=white" />
  <img src="https://img.shields.io/badge/FAISS-Vector_Store-FF6F00?style=for-the-badge" />
  <img src="https://img.shields.io/badge/License-MIT-green?style=for-the-badge" />
</div>

<br/>

> **CVALIGN** is a full-stack AI-powered platform that automates CV screening and candidate ranking for job openings. It uses a **Retrieval-Augmented Generation (RAG)** pipeline backed by Google Gemini to evaluate resumes against job descriptions — giving hiring teams a structured, explainable, and fast candidate shortlisting experience.

---

## ✨ Features

- 🔐 **JWT Authentication** with role-based access control (Admin / Hiring Manager / Recruiter)
- 📋 **Job Management** — create and manage job postings with structured descriptions
- 📄 **Bulk CV Upload** — upload PDFs and DOCX files (up to 50 at a time)
- 🤖 **AI Evaluation** — RAG pipeline extracts, embeds, and evaluates every CV against job requirements
- 📊 **Ranked Dashboard** — candidates ranked by AI score with skill breakdowns and explanations
- 📁 **CSV Export** — export candidate data for any job
- 👨‍💼 **Admin Panel** — full user management (create, promote, deactivate users)
- 🌙 **Dark-mode UI** — glassmorphism design with micro-animations

---

## 🏗️ Architecture

```
┌──────────────────┐     ┌──────────────────┐     ┌──────────────────┐
│   React 19       │────▶│   FastAPI         │────▶│   SQLite         │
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

---

## 🛠️ Tech Stack

| Layer        | Technology                        |
|--------------|-----------------------------------|
| **Frontend** | React 19 + Tailwind CSS v4        |
| **Bundler**  | Vite 8                            |
| **Backend**  | Python 3.12 + FastAPI             |
| **Database** | SQLite (async via aiosqlite)      |
| **Auth**     | JWT (python-jose + passlib)       |
| **Doc Parse**| PyMuPDF + python-docx             |
| **Embeddings**| all-MiniLM-L6-v2 (HuggingFace)  |
| **Vectors**  | FAISS (faiss-cpu)                 |
| **RAG**      | LangChain + LangGraph             |
| **LLM**      | Google Gemini 2.5 Flash           |

---

## 👥 User Roles (RBAC)

| Role            | Capabilities                                                              |
|-----------------|---------------------------------------------------------------------------|
| **Admin**       | Full access — user management, all CRUD, evaluation, export               |
| **Hiring Manager** | Create/manage jobs, view stats, export CSV reports                    |
| **Recruiter**   | Upload CVs, trigger evaluations, add notes, filter candidates              |

---

## 🚀 Getting Started

### Prerequisites

- Python **3.12+**
- Node.js **18+** and npm
- A **Google AI API Key** (Gemini) — get one at [aistudio.google.com](https://aistudio.google.com/app/apikey)

---

### 1. Clone the Repository

```bash
git clone https://github.com/Aloflomander/CVALIGN.git
cd CVALIGN
```

---

### 2. Backend Setup

```bash
cd backend

# Create and activate virtual environment
python -m venv venv

# On Windows
venv\Scripts\activate
# On macOS/Linux
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Set up environment variables
cp .env.example .env
# Now edit .env and fill in your GOOGLE_API_KEY and other settings
```

#### Configure `.env`

Open `backend/.env` and fill in your values:

```env
# Application
APP_NAME=CVALIGN
DEBUG=true

# Security — CHANGE THIS in production!
SECRET_KEY=your-super-secret-key-change-this-in-production

# Google AI (Required)
GOOGLE_API_KEY=your-google-api-key-here
LLM_MODEL=gemini-2.5-flash
```

#### Run the Backend

```bash
# From the backend/ directory (with venv activated)
uvicorn app.main:app --reload --port 8000
```

The API will be available at `http://localhost:8000`  
Interactive docs: `http://localhost:8000/docs`

---

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start the dev server
npm run dev
```

The frontend will be available at `http://localhost:5173`

---

## 📁 Project Structure

```
CVALIGN/
├── backend/
│   ├── app/
│   │   ├── main.py            # FastAPI app entry point
│   │   ├── config.py          # Pydantic settings
│   │   ├── database.py        # Async SQLAlchemy setup
│   │   ├── models/            # SQLAlchemy ORM models
│   │   ├── schemas/           # Pydantic request/response schemas
│   │   ├── routers/           # API route handlers
│   │   │   ├── auth.py
│   │   │   ├── jobs.py
│   │   │   ├── candidates.py
│   │   │   ├── evaluate.py
│   │   │   └── users.py
│   │   ├── services/          # Business logic (RAG, evaluation)
│   │   └── core/              # Auth utilities, security
│   ├── requirements.txt
│   └── .env.example           # Template — copy to .env and fill in
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx            # Root component & routing
│   │   ├── pages/             # Route-level page components
│   │   ├── components/        # Reusable UI components
│   │   ├── context/           # React context (auth state)
│   │   ├── api/               # Axios API client
│   │   └── utils/             # Helper utilities
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── DESIGN.md                  # Architecture & design decisions
└── README.md
```

---

## 🔑 Environment Variables

All configuration lives in `backend/.env`. Copy `backend/.env.example` to get started.

| Variable                    | Description                              | Default                        |
|-----------------------------|------------------------------------------|--------------------------------|
| `APP_NAME`                  | Application name                         | `CVALIGN`                      |
| `DEBUG`                     | Enable debug mode                        | `true`                         |
| `SECRET_KEY`                | JWT signing secret — **change this!**    | —                              |
| `ALGORITHM`                 | JWT algorithm                            | `HS256`                        |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Access token lifetime (minutes)        | `30`                           |
| `REFRESH_TOKEN_EXPIRE_DAYS` | Refresh token lifetime (days)            | `7`                            |
| `DATABASE_URL`              | SQLAlchemy async database URL            | `sqlite+aiosqlite:///./cvalign.db` |
| `GOOGLE_API_KEY`            | **Required** — Google Gemini API key     | —                              |
| `LLM_MODEL`                 | Gemini model to use                      | `gemini-2.5-flash`             |
| `EMBEDDING_MODEL`           | HuggingFace sentence transformer model   | `all-MiniLM-L6-v2`             |
| `MAX_FILE_SIZE_MB`          | Max CV file size in MB                   | `10`                           |
| `MAX_BATCH_SIZE`            | Max CVs per upload batch                 | `50`                           |
| `UPLOAD_DIR`                | Directory for uploaded CVs               | `./uploads`                    |
| `VECTOR_STORE_DIR`          | Directory for FAISS vector indexes       | `./vector_store`               |

---

## 🔒 Security Notes

- **Never commit your `.env` file** — it is listed in `.gitignore`
- Change `SECRET_KEY` to a long, random string before deploying to production
- The `GOOGLE_API_KEY` in `.env.example` is a placeholder — replace with your own key
- For production, consider using environment secrets (e.g., Railway, Render, Fly.io secrets management)

---

## 📜 API Overview

Once the backend is running, visit `http://localhost:8000/docs` for the full interactive Swagger UI.

| Method | Endpoint                           | Description                   |
|--------|------------------------------------|-------------------------------|
| POST   | `/api/auth/login`                  | Login & get JWT tokens        |
| POST   | `/api/auth/refresh`                | Refresh access token          |
| GET    | `/api/jobs`                        | List all jobs                 |
| POST   | `/api/jobs`                        | Create a job                  |
| GET    | `/api/jobs/{id}`                   | Get job details               |
| POST   | `/api/candidates/upload/{job_id}`  | Upload CVs for a job          |
| GET    | `/api/candidates/{job_id}`         | List candidates for a job     |
| POST   | `/api/evaluate/{job_id}`           | Trigger AI evaluation         |
| GET    | `/api/export/{job_id}`             | Export candidates as CSV      |
| GET    | `/api/users`                       | List users (Admin only)       |

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License.

---

<div align="center">
  Built with ❤️ using FastAPI, React, and Google Gemini
</div>
