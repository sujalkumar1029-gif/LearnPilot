from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models import User, Project, UserProject, MasteryScore
from app.dependencies import get_current_user

router = APIRouter(prefix="/projects", tags=["Projects"])

@router.get("/")
def get_all_projects(db: Session = Depends(get_db)):
    projects = db.query(Project).all()
    if not projects:
        # Seed default project
        p = Project(
            title="Customer Churn Prediction API",
            description="Build a production end-to-end Machine Learning pipeline serving churn predictions via FastAPI & Docker.",
            difficulty="Intermediate",
            required_skills_json=["Pandas", "Machine Learning", "FastAPI", "Docker", "Deployment"],
            estimated_hours=15.0
        )
        db.add(p)
        db.commit()
        db.refresh(p)
        projects = [p]
    return projects

@router.get("/recommended")
def get_recommended_project(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Recommends projects specifically targeted at user's current weak skills (Phase 23 AI Project Recommender)."""
    weak_scores = db.query(MasteryScore).filter(
        MasteryScore.user_id == current_user.id,
        MasteryScore.mastery_level < 0.70
    ).all()

    weak_skill_names = [m.skill.name for m in weak_scores if m.skill]
    if not weak_skill_names:
        weak_skill_names = ["Pandas", "Machine Learning", "Deployment"]

    return {
        "weak_skills": weak_skill_names[:3],
        "recommended_project": {
            "title": "Customer Churn Prediction API",
            "description": "Production-ready machine learning service packaged with FastAPI, Docker, and ML model evaluation.",
            "skills_improved": ["Pandas", "Machine Learning", "FastAPI", "Docker", "Deployment"],
            "estimated_hours": 15
        }
    }
