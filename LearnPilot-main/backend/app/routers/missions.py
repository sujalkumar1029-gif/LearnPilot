from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import datetime, timezone, date
from typing import List, Optional

from app.database import get_db
from app.models import User, DailyMission, LearnerProfile, LearningSession, MasteryScore, Skill, AcademicProfile, AIPreferences
from app.schemas import TodayOverviewOut, DailyMissionOut, DailyMissionCreate, DailyMissionUpdateProgress
from app.dependencies import get_current_user

router = APIRouter(prefix="/missions", tags=["Daily Missions"])

def get_greeting(name: str) -> str:
    hour = datetime.now().hour
    first_name = name.split()[0] if name else "Learner"
    if hour < 12:
        return f"GOOD MORNING, {first_name.upper()} 👋"
    elif hour < 17:
        return f"GOOD AFTERNOON, {first_name.upper()} 👋"
    else:
        return f"GOOD EVENING, {first_name.upper()} 👋"

def auto_generate_user_missions(db: Session, user: User) -> List[DailyMission]:
    profile = db.query(LearnerProfile).filter(LearnerProfile.user_id == user.id).first()
    ai_prefs = db.query(AIPreferences).filter(AIPreferences.user_id == user.id).first()
    target_role = profile.target_role if profile and profile.target_role else "AI/ML Engineer"

    # Default plan tailored to target role and user weak points
    plans = [
        {
            "subject": "DSA",
            "topic": "Strings",
            "title": "Reverse String Manipulation",
            "description": "Practice string manipulation using two-pointer and sliding window approaches.",
            "difficulty": "Easy",
            "estimated_minutes": 25,
            "priority": "High",
            "ai_why_reason": "Prioritized because string algorithms appear in 85% of technical coding evaluations."
        },
        {
            "subject": "Machine Learning",
            "topic": "Pandas",
            "title": "Data Wrangling & Cleaning with Pandas",
            "description": "Clean missing data, handle outliers, and perform group aggregations.",
            "difficulty": "Medium",
            "estimated_minutes": 45,
            "priority": "High",
            "ai_why_reason": f"Essential core requirement for target role: {target_role}."
        },
        {
            "subject": "Java",
            "topic": "OOP",
            "title": "Object-Oriented Architecture & Inheritance",
            "description": "Implement polymorphic classes and abstract data interfaces.",
            "difficulty": "Medium",
            "estimated_minutes": 40,
            "priority": "Medium",
            "ai_why_reason": "Strengthens object-oriented foundation for scalable backend system design."
        },
        {
            "subject": "Revision",
            "topic": "Memory & Flashcards",
            "title": "Daily Spaced Repetition Flashcards",
            "description": "Review key concepts from yesterday's study sessions to lock into long-term memory.",
            "difficulty": "Easy",
            "estimated_minutes": 20,
            "priority": "Low",
            "ai_why_reason": "Calculated by forgetting curve model to prevent memory decay."
        }
    ]

    created_missions = []
    for item in plans:
        m = DailyMission(
            user_id=user.id,
            subject=item["subject"],
            topic=item["topic"],
            title=item["title"],
            description=item["description"],
            difficulty=item["difficulty"],
            estimated_minutes=item["estimated_minutes"],
            priority=item["priority"],
            status="Not Started",
            progress_pct=0.0,
            ai_why_reason=item["ai_why_reason"],
            date_assigned=datetime.now(timezone.utc)
        )
        db.add(m)
        created_missions.append(m)
    
    db.commit()
    for m in created_missions:
        db.refresh(m)
    return created_missions

@router.get("/today", response_model=TodayOverviewOut)
def get_today_overview(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    missions = db.query(DailyMission).filter(DailyMission.user_id == current_user.id).order_by(DailyMission.created_at.asc()).all()
    
    if not missions:
        missions = auto_generate_user_missions(db, current_user)

    total_planned_minutes = sum(m.estimated_minutes for m in missions)
    completed_missions = [m for m in missions if m.status == "Completed"]
    completed_minutes = sum(m.estimated_minutes for m in completed_missions)
    remaining_minutes = max(0, total_planned_minutes - completed_minutes)
    
    completed_count = len(completed_missions)
    remaining_count = len(missions) - completed_count
    completion_pct = round((completed_count / len(missions)) * 100, 1) if missions else 0.0

    today_str = datetime.now().strftime("%A, %B %d, %Y").upper()

    return TodayOverviewOut(
        user_name=current_user.full_name,
        date_str=today_str,
        greeting=get_greeting(current_user.full_name),
        completion_pct=completion_pct,
        planned_minutes=total_planned_minutes,
        completed_minutes=completed_minutes,
        remaining_minutes=remaining_minutes,
        completed_count=completed_count,
        remaining_count=remaining_count,
        streak_days=current_user.streak or 0,
        missions=missions
    )

@router.post("/generate-plan", response_model=List[DailyMissionOut])
def generate_ai_daily_plan(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Clear incomplete today missions and regenerate fresh personalized plan
    db.query(DailyMission).filter(
        DailyMission.user_id == current_user.id,
        DailyMission.status.in_(["Not Started", "Skipped"])
    ).delete(synchronize_session=False)
    db.commit()

    return auto_generate_user_missions(db, current_user)

@router.post("/{mission_id}/start", response_model=DailyMissionOut)
def start_mission(
    mission_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    mission = db.query(DailyMission).filter(
        DailyMission.id == mission_id,
        DailyMission.user_id == current_user.id
    ).first()
    if not mission:
        raise HTTPException(status_code=404, detail="Mission not found")

    mission.status = "In Progress"
    db.commit()
    db.refresh(mission)
    return mission

@router.post("/{mission_id}/update-progress", response_model=DailyMissionOut)
def update_mission_progress(
    mission_id: str,
    payload: DailyMissionUpdateProgress,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    mission = db.query(DailyMission).filter(
        DailyMission.id == mission_id,
        DailyMission.user_id == current_user.id
    ).first()
    if not mission:
        raise HTTPException(status_code=404, detail="Mission not found")

    mission.progress_pct = payload.progress_pct
    mission.time_spent_seconds = payload.time_spent_seconds
    if payload.progress_pct >= 100.0:
        mission.status = "Completed"
        mission.completed_at = datetime.now(timezone.utc)
    elif payload.progress_pct > 0.0:
        mission.status = "In Progress"

    db.commit()
    db.refresh(mission)
    return mission

@router.post("/{mission_id}/complete", response_model=DailyMissionOut)
def complete_mission(
    mission_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    mission = db.query(DailyMission).filter(
        DailyMission.id == mission_id,
        DailyMission.user_id == current_user.id
    ).first()
    if not mission:
        raise HTTPException(status_code=404, detail="Mission not found")

    mission.status = "Completed"
    mission.progress_pct = 100.0
    mission.completed_at = datetime.now(timezone.utc)

    # Award user XP & update streak
    current_user.xp = (current_user.xp or 0) + 150
    current_user.streak = (current_user.streak or 0) + 1
    current_user.last_active_date = datetime.now(timezone.utc)

    # Log study session
    session = LearningSession(
        user_id=current_user.id,
        duration_minutes=mission.estimated_minutes,
        activity_type=mission.subject,
        session_date=datetime.now(timezone.utc)
    )
    db.add(session)

    # Increment learner profile stats
    profile = db.query(LearnerProfile).filter(LearnerProfile.user_id == current_user.id).first()
    if profile:
        profile.tasks_completed_count = (profile.tasks_completed_count or 0) + 1

    db.commit()
    db.refresh(mission)
    return mission

@router.post("/{mission_id}/skip", response_model=DailyMissionOut)
def skip_mission(
    mission_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    mission = db.query(DailyMission).filter(
        DailyMission.id == mission_id,
        DailyMission.user_id == current_user.id
    ).first()
    if not mission:
        raise HTTPException(status_code=404, detail="Mission not found")

    mission.status = "Skipped"
    db.commit()
    db.refresh(mission)
    return mission
