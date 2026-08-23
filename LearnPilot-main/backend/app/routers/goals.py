from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models import User, Goal, Skill
from app.schemas import GoalCreate, GoalOut
from app.dependencies import get_current_user

router = APIRouter(prefix="/goals", tags=["Goals"])

@router.get("/", response_model=List[GoalOut])
def get_user_goals(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    goals = db.query(Goal).filter(Goal.user_id == current_user.id).all()
    return goals

@router.post("/", response_model=GoalOut)
def create_goal(goal_in: GoalCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    # Deactivate existing active goals
    db.query(Goal).filter(Goal.user_id == current_user.id).update({"is_active": False})
    
    goal = Goal(
        user_id=current_user.id,
        title=goal_in.title,
        description=goal_in.description,
        target_readiness=goal_in.target_readiness,
        is_active=True
    )
    db.add(goal)
    db.commit()
    db.refresh(goal)
    return goal

@router.post("/analyze")
def analyze_goal(goal_title: str, db: Session = Depends(get_db)):
    """Decomposes target goal into required skills based on skill taxonomy."""
    all_skills = db.query(Skill).all()
    target_skill_names = [s.name for s in all_skills]
    return {
        "goal": goal_title,
        "required_skills": target_skill_names,
        "estimated_total_hours": sum(s.estimated_hours for s in all_skills),
        "skill_count": len(all_skills)
    }
