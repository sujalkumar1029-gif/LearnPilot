from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import datetime, timezone
from typing import List, Dict, Any

from app.database import get_db
from app.models import (
    User, LearnerProfile, AcademicProfile, AIPreferences, UserSettings, 
    UserSessionHistory, Goal, MasteryScore, AssessmentAttempt, Progress, 
    Recommendation, LearningSession, LearningPath, XPTransaction, GameAttempt, MistakeRecord
)
from app.schemas import ChangePasswordRequest, SessionOut, OnboardingWizardSubmit, UserSettingsUpdate, UserSettingsOut
from app.security import verify_password, hash_password
from app.dependencies import get_current_user

router = APIRouter(prefix="/account", tags=["Account & Security"])

# Settings
@router.get("/settings", response_model=UserSettingsOut)
def get_user_settings(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    settings = db.query(UserSettings).filter(UserSettings.user_id == current_user.id).first()
    if not settings:
        settings = UserSettings(user_id=current_user.id)
        db.add(settings)
        db.commit()
        db.refresh(settings)
    return settings

@router.put("/settings", response_model=UserSettingsOut)
def update_user_settings(
    settings_in: UserSettingsUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    settings = db.query(UserSettings).filter(UserSettings.user_id == current_user.id).first()
    if not settings:
        settings = UserSettings(user_id=current_user.id)
        db.add(settings)

    if settings_in.appearance_theme is not None:
        settings.appearance_theme = settings_in.appearance_theme
    if settings_in.email_notifications is not None:
        settings.email_notifications = settings_in.email_notifications

    db.commit()
    db.refresh(settings)
    return settings

# Change Password
@router.post("/change-password")
def change_password(
    req: ChangePasswordRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if not verify_password(req.current_password, current_user.hashed_password):
        raise HTTPException(status_code=400, detail="Current password is incorrect.")
    
    current_user.hashed_password = hash_password(req.new_password)
    db.commit()
    return {"message": "Password updated successfully."}

# Active Sessions
@router.get("/sessions", response_model=List[SessionOut])
def get_active_sessions(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    sessions = db.query(UserSessionHistory).filter(UserSessionHistory.user_id == current_user.id).all()
    if not sessions:
        # Create initial active session record
        sess = UserSessionHistory(
            user_id=current_user.id,
            device_info="Web Browser (Chrome/Edge)",
            ip_address="127.0.0.1",
            location="Local Client Session",
            is_active=True
        )
        db.add(sess)
        db.commit()
        db.refresh(sess)
        sessions = [sess]
    return sessions

@router.delete("/sessions/all")
def sign_out_all_devices(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    db.query(UserSessionHistory).filter(UserSessionHistory.user_id == current_user.id).update({"is_active": False})
    db.commit()
    return {"message": "Signed out of all other active sessions."}

# Onboarding Wizard Submission
@router.post("/onboarding-wizard")
def submit_onboarding_wizard(
    data: OnboardingWizardSubmit,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # 1. Update user
    current_user.full_name = data.full_name
    current_user.onboarding_completed = True

    # 2. Update Academic Profile
    acad = db.query(AcademicProfile).filter(AcademicProfile.user_id == current_user.id).first()
    if not acad:
        acad = AcademicProfile(user_id=current_user.id)
        db.add(acad)
    acad.degree = data.degree
    acad.college = data.college
    acad.branch = data.branch
    acad.current_year = data.current_year
    acad.current_semester = data.current_semester
    acad.academic_goals_json = data.goals

    # 3. Update Learner Profile
    profile = db.query(LearnerProfile).filter(LearnerProfile.user_id == current_user.id).first()
    if not profile:
        profile = LearnerProfile(user_id=current_user.id)
        db.add(profile)
    profile.target_role = data.target_career
    profile.destination = data.target_career
    profile.daily_study_target_hours = data.daily_study_hours
    profile.daily_learning_minutes = int(data.daily_study_hours * 60)
    profile.preferred_language = data.preferred_language
    profile.preferred_explanation_style = data.explanation_style
    profile.current_skills_json = data.current_skills
    profile.onboarding_completed = True

    # 4. Update AI Preferences
    ai_p = db.query(AIPreferences).filter(AIPreferences.user_id == current_user.id).first()
    if not ai_p:
        ai_p = AIPreferences(user_id=current_user.id)
        db.add(ai_p)
    ai_p.learning_pace = data.learning_pace
    ai_p.explanation_style = data.explanation_style
    ai_p.language = data.preferred_language

    db.commit()
    return {"message": "Onboarding completed successfully", "onboarding_completed": True}

# My Data Export
@router.get("/my-data")
def download_my_data(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    profile = db.query(LearnerProfile).filter(LearnerProfile.user_id == current_user.id).first()
    academic = db.query(AcademicProfile).filter(AcademicProfile.user_id == current_user.id).first()
    ai_prefs = db.query(AIPreferences).filter(AIPreferences.user_id == current_user.id).first()
    goals = db.query(Goal).filter(Goal.user_id == current_user.id).all()
    masteries = db.query(MasteryScore).filter(MasteryScore.user_id == current_user.id).all()
    attempts = db.query(AssessmentAttempt).filter(AssessmentAttempt.user_id == current_user.id).all()
    sessions = db.query(LearningSession).filter(LearningSession.user_id == current_user.id).all()
    games = db.query(GameAttempt).filter(GameAttempt.user_id == current_user.id).all()

    return {
        "export_date": datetime.now(timezone.utc).isoformat(),
        "user_profile": {
            "id": current_user.id,
            "email": current_user.email,
            "student_id": current_user.student_id,
            "full_name": current_user.full_name,
            "account_type": current_user.account_type,
            "account_status": current_user.account_status,
            "xp": current_user.xp,
            "streak": current_user.streak,
            "level": current_user.level,
            "created_at": current_user.created_at.isoformat() if current_user.created_at else None
        },
        "academic_profile": {
            "degree": academic.degree if academic else None,
            "college": academic.college if academic else None,
            "branch": academic.branch if academic else None,
            "current_year": academic.current_year if academic else None,
            "current_semester": academic.current_semester if academic else None,
            "cgpa": academic.cgpa if academic else None,
            "target_cgpa": academic.target_cgpa if academic else None,
            "graduation_year": academic.graduation_year if academic else None,
            "academic_goals": academic.academic_goals_json if academic else []
        },
        "learning_profile": {
            "target_role": profile.target_role if profile else None,
            "current_level": profile.current_level if profile else None,
            "daily_study_target_hours": profile.daily_study_target_hours if profile else 3.0,
            "current_skills": profile.current_skills_json if profile else [],
            "weak_skills": profile.weak_skills_json if profile else []
        },
        "ai_preferences": {
            "learning_pace": ai_prefs.learning_pace if ai_prefs else "Normal",
            "difficulty": ai_prefs.difficulty if ai_prefs else "Intermediate",
            "explanation_style": ai_prefs.explanation_style if ai_prefs else "Example-based",
            "language": ai_prefs.language if ai_prefs else "English"
        },
        "goals_count": len(goals),
        "assessments_count": len(attempts),
        "learning_sessions_count": len(sessions),
        "games_count": len(games)
    }

# Delete Account
@router.delete("/delete-me")
def delete_account(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    user_id = current_user.id
    # SQLAlchemy relationship cascades will remove all linked profile, goals, masteries, etc.
    db.delete(current_user)
    db.commit()
    return {"message": f"Account {user_id} deleted permanently."}
