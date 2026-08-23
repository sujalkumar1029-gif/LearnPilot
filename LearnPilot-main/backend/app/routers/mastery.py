from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models import User, MasteryScore, Skill, AssessmentAttempt
from app.schemas import MasteryScoreOut, ConfidenceGapOut
from app.dependencies import get_current_user

router = APIRouter(prefix="/mastery", tags=["Mastery & Skill Twin"])

@router.get("/twin", response_model=List[MasteryScoreOut])
def get_skill_twin(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Returns user's full Skill Twin profile mastery vector."""
    scores = db.query(MasteryScore).filter(MasteryScore.user_id == current_user.id).all()
    results = []
    for s in scores:
        results.append(MasteryScoreOut(
            skill_id=s.skill_id,
            skill_name=s.skill.name,
            p_knowledge=s.p_knowledge,
            mastery_level=s.mastery_level,
            status=s.status,
            last_updated=s.last_updated
        ))
    return results

@router.get("/confidence-gaps", response_model=List[ConfidenceGapOut])
def get_confidence_gaps(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    attempts = db.query(AssessmentAttempt).filter(AssessmentAttempt.user_id == current_user.id).all()
    out = []
    for a in attempts:
        warning = None
        if a.confidence_gap > 0.25:
            warning = "Overconfidence detected"
        elif a.confidence_gap < -0.25:
            warning = "Underestimating self"

        out.append(ConfidenceGapOut(
            skill_name=a.assessment.skill.name,
            perceived_confidence=a.perceived_confidence,
            actual_mastery=a.actual_score,
            confidence_gap=a.confidence_gap,
            status_warning=warning
        ))
    return out
