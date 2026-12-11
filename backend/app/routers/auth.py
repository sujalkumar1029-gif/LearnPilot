from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User, LearnerProfile
from app.schemas import UserRegister, UserLogin, TokenResponse, UserOut
from app.security import hash_password, verify_password, create_access_token
from app.dependencies import get_current_user

from app.models import User, LearnerProfile, AcademicProfile, AIPreferences, UserSettings

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/register", response_model=TokenResponse)
def register(user_in: UserRegister, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.email == user_in.email.lower().strip()).first()
    if existing:
        raise HTTPException(status_code=400, detail="This email is already registered. Sign in instead.")
    
    user = User(
        email=user_in.email.lower().strip(),
        hashed_password=hash_password(user_in.password),
        full_name=user_in.full_name,
        username=user_in.full_name.lower().replace(" ", "_"),
        xp=0,
        streak=0,
        level=1,
        onboarding_completed=False
    )
    db.add(user)
    db.flush()

    # Create associated default profiles & settings
    profile = LearnerProfile(user_id=user.id, onboarding_completed=False)
    academic = AcademicProfile(user_id=user.id)
    ai_prefs = AIPreferences(user_id=user.id)
    settings = UserSettings(user_id=user.id)

    db.add(profile)
    db.add(academic)
    db.add(ai_prefs)
    db.add(settings)

    db.commit()
    db.refresh(user)

    token = create_access_token({"sub": user.id, "email": user.email})
    return TokenResponse(
        access_token=token,
        token_type="bearer",
        user_id=user.id,
        email=user.email,
        full_name=user.full_name,
        student_id=user.student_id,
        xp=user.xp,
        streak=user.streak,
        level=user.level,
        onboarding_completed=user.onboarding_completed
    )

@router.post("/login", response_model=TokenResponse)
def login(credentials: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == credentials.email.lower().strip()).first()
    if not user or not verify_password(credentials.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    # Ensure profile records exist if registered before schema update
    if not user.academic_profile:
        db.add(AcademicProfile(user_id=user.id))
    if not user.ai_preferences:
        db.add(AIPreferences(user_id=user.id))
    if not user.settings:
        db.add(UserSettings(user_id=user.id))
    db.commit()
    db.refresh(user)

    token = create_access_token({"sub": user.id, "email": user.email})
    return TokenResponse(
        access_token=token,
        token_type="bearer",
        user_id=user.id,
        email=user.email,
        full_name=user.full_name,
        student_id=user.student_id,
        xp=user.xp or 0,
        streak=user.streak or 0,
        level=user.level or 1,
        onboarding_completed=user.onboarding_completed or False
    )

@router.get("/me", response_model=UserOut)
def get_me(current_user: User = Depends(get_current_user)):
    return current_user
