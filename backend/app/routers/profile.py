from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.dependencies import get_current_user
from app.models import User, LearnerProfile, AcademicProfile
from app.schemas import ProfileUpdate, ProfileOut, AcademicProfileUpdate, AcademicProfileOut

router = APIRouter(prefix="/profile", tags=["Learner Profile"])

@router.get("/me", response_model=ProfileOut)
def get_profile(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    profile = db.query(LearnerProfile).filter(LearnerProfile.user_id == current_user.id).first()
    if not profile:
        profile = LearnerProfile(user_id=current_user.id)
        db.add(profile)
        db.commit()
        db.refresh(profile)
    return profile

@router.get("/academic", response_model=AcademicProfileOut)
def get_academic_profile(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    academic = db.query(AcademicProfile).filter(AcademicProfile.user_id == current_user.id).first()
    if not academic:
        academic = AcademicProfile(user_id=current_user.id)
        db.add(academic)
        db.commit()
        db.refresh(academic)
    return academic

@router.put("/academic", response_model=AcademicProfileOut)
def update_academic_profile(
    academic_in: AcademicProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    academic = db.query(AcademicProfile).filter(AcademicProfile.user_id == current_user.id).first()
    if not academic:
        academic = AcademicProfile(user_id=current_user.id)
        db.add(academic)

    if academic_in.degree is not None:
        academic.degree = academic_in.degree
    if academic_in.college is not None:
        academic.college = academic_in.college
    if academic_in.branch is not None:
        academic.branch = academic_in.branch
    if academic_in.current_year is not None:
        academic.current_year = academic_in.current_year
    if academic_in.current_semester is not None:
        academic.current_semester = academic_in.current_semester
    if academic_in.cgpa is not None:
        academic.cgpa = academic_in.cgpa
    if academic_in.target_cgpa is not None:
        academic.target_cgpa = academic_in.target_cgpa
    if academic_in.graduation_year is not None:
        academic.graduation_year = academic_in.graduation_year
    if academic_in.academic_goals_json is not None:
        academic.academic_goals_json = academic_in.academic_goals_json
    if academic_in.target_examinations_json is not None:
        academic.target_examinations_json = academic_in.target_examinations_json

    db.commit()
    db.refresh(academic)
    return academic

@router.put("/me", response_model=ProfileOut)
def update_profile(
    profile_in: ProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    profile = db.query(LearnerProfile).filter(LearnerProfile.user_id == current_user.id).first()
    if not profile:
        profile = LearnerProfile(user_id=current_user.id)
        db.add(profile)

    destination_changed = False

    if profile_in.target_role is not None:
        if profile.target_role != profile_in.target_role:
            destination_changed = True
        profile.target_role = profile_in.target_role
    if profile_in.destination is not None:
        if profile.destination != profile_in.destination:
            destination_changed = True
        profile.destination = profile_in.destination
        profile.target_role = profile_in.destination
    if profile_in.current_level is not None:
        profile.current_level = profile_in.current_level
    if profile_in.deadline is not None:
        profile.deadline = profile_in.deadline
    if profile_in.weekly_hours is not None:
        profile.weekly_hours = profile_in.weekly_hours
    if profile_in.daily_learning_minutes is not None:
        profile.daily_learning_minutes = profile_in.daily_learning_minutes
    if profile_in.current_skills_json is not None:
        profile.current_skills_json = profile_in.current_skills_json
    if profile_in.weak_skills_json is not None:
        profile.weak_skills_json = profile_in.weak_skills_json
    if profile_in.learning_preferences_json is not None:
        profile.learning_preferences_json = profile_in.learning_preferences_json
    if profile_in.learning_style_json is not None:
        profile.learning_style_json = profile_in.learning_style_json
    if profile_in.confidence_level is not None:
        profile.confidence_level = profile_in.confidence_level
    if profile_in.onboarding_completed is not None:
        profile.onboarding_completed = profile_in.onboarding_completed
        current_user.onboarding_completed = profile_in.onboarding_completed

    # If destination changed, deactivate existing learning path to trigger route recalculation
    if destination_changed:
        from app.models import LearningPath
        active_paths = db.query(LearningPath).filter(LearningPath.user_id == current_user.id, LearningPath.is_active == True).all()
        for p in active_paths:
            p.is_active = False

    db.commit()
    db.refresh(profile)
    db.refresh(current_user)
    return profile
