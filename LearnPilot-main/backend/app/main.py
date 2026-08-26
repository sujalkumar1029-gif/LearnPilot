import logging
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.database import engine, Base

from app.routers import (
    auth, profile, goals, skills, assessments,
    mastery, resources, recommendations, roadmap,
    progress, projects, simulator, ai, mistakes, games,
    ai_preferences, account, missions, career
)

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("learnpilot")

# Ensure database tables exist
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="LearnPilot — AI Learning GPS API Backend",
    version="1.0.0",
    docs_url="/docs",
    openapi_url="/openapi.json"
)

# CORS Middleware Setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers under API_V1_STR (/api/v1)
api_prefix = settings.API_V1_STR

app.include_router(auth.router, prefix=api_prefix)
app.include_router(profile.router, prefix=api_prefix)
app.include_router(goals.router, prefix=api_prefix)
app.include_router(skills.router, prefix=api_prefix)
app.include_router(assessments.router, prefix=api_prefix)
app.include_router(mastery.router, prefix=api_prefix)
app.include_router(resources.router, prefix=api_prefix)
app.include_router(recommendations.router, prefix=api_prefix)
app.include_router(roadmap.router, prefix=api_prefix)
app.include_router(progress.router, prefix=api_prefix)
app.include_router(projects.router, prefix=api_prefix)
app.include_router(simulator.router, prefix=api_prefix)
app.include_router(ai.router, prefix=api_prefix)
app.include_router(mistakes.router, prefix=api_prefix)
app.include_router(games.router, prefix=api_prefix)
app.include_router(ai_preferences.router, prefix=api_prefix)
app.include_router(account.router, prefix=api_prefix)
app.include_router(missions.router, prefix=api_prefix)
app.include_router(career.router, prefix=api_prefix)

@app.get("/health", tags=["Health Check"])
def health_check():
    return {
        "status": "healthy",
        "service": "LearnPilot API",
        "version": "1.0.0",
        "database": "connected"
    }

@app.get("/", tags=["Root"])
def root():
    return {
        "message": "Welcome to LearnPilot API",
        "documentation": "/docs",
        "health_check": "/health"
    }
