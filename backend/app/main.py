"""
CVALIGN FastAPI Application Entry Point
Configures CORS, lifespan, and registers all routers.
"""

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import create_tables


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan: create tables on startup."""
    await create_tables()
    print(f"[START] {settings.APP_NAME} API is starting up...")
    print(f"[DB] Database: {settings.DATABASE_URL}")
    print(f"[AI] LLM Model: {settings.LLM_MODEL}")
    yield
    print(f"[STOP] {settings.APP_NAME} API is shutting down...")


app = FastAPI(
    title=settings.APP_NAME,
    description="RAG-Powered CV Evaluation & Ranking Platform",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
from app.routers.auth import router as auth_router
from app.routers.jobs import router as jobs_router
from app.routers.users import router as users_router
from app.routers.candidates import router as candidates_router
from app.routers.candidates import export_router
from app.routers.evaluate import router as evaluate_router

app.include_router(auth_router, prefix=settings.API_PREFIX)
app.include_router(jobs_router, prefix=settings.API_PREFIX)
app.include_router(users_router, prefix=settings.API_PREFIX)
app.include_router(candidates_router, prefix=settings.API_PREFIX)
app.include_router(export_router, prefix=settings.API_PREFIX)
app.include_router(evaluate_router, prefix=settings.API_PREFIX)


@app.get("/")
async def root():
    return {
        "app": settings.APP_NAME,
        "version": "1.0.0",
        "status": "running",
        "docs": "/docs",
    }


@app.get("/health")
async def health():
    return {"status": "healthy"}
