from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User, AIPreferences
from app.schemas import AIPreferencesUpdate, AIPreferencesOut
from app.dependencies import get_current_user

router = APIRouter(prefix="/ai-preferences", tags=["AI Preferences"])

@router.get("/me", response_model=AIPreferencesOut)
def get_ai_preferences(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    prefs = db.query(AIPreferences).filter(AIPreferences.user_id == current_user.id).first()
    if not prefs:
        prefs = AIPreferences(user_id=current_user.id)
        db.add(prefs)
        db.commit()
        db.refresh(prefs)
    return prefs

@router.put("/me", response_model=AIPreferencesOut)
def update_ai_preferences(
    prefs_in: AIPreferencesUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    prefs = db.query(AIPreferences).filter(AIPreferences.user_id == current_user.id).first()
    if not prefs:
        prefs = AIPreferences(user_id=current_user.id)
        db.add(prefs)

    if prefs_in.learning_pace is not None:
        prefs.learning_pace = prefs_in.learning_pace
    if prefs_in.difficulty is not None:
        prefs.difficulty = prefs_in.difficulty
    if prefs_in.explanation_style is not None:
        prefs.explanation_style = prefs_in.explanation_style
    if prefs_in.language is not None:
        prefs.language = prefs_in.language
    if prefs_in.personalized_recommendations is not None:
        prefs.personalized_recommendations = prefs_in.personalized_recommendations
    if prefs_in.weak_topic_detection is not None:
        prefs.weak_topic_detection = prefs_in.weak_topic_detection
    if prefs_in.daily_planning is not None:
        prefs.daily_planning = prefs_in.daily_planning
    if prefs_in.ai_study_assistant is not None:
        prefs.ai_study_assistant = prefs_in.ai_study_assistant
    if prefs_in.exam_mode is not None:
        prefs.exam_mode = prefs_in.exam_mode
    if prefs_in.career_recommendations is not None:
        prefs.career_recommendations = prefs_in.career_recommendations

    db.commit()
    db.refresh(prefs)
    return prefs
