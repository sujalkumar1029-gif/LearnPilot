from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from pydantic import BaseModel
from app.database import get_db
from app.models import User, GameAttempt, XPTransaction
from app.dependencies import get_current_user

router = APIRouter(prefix="/games", tags=["Games & Leaderboard"])

class GameSubmitRequest(BaseModel):
    game_type: str # CODE_BATTLE, DEBUG_DUNGEON, CONCEPT_QUEST, 60S_CHALLENGE, AI_MYSTERY
    score: int
    accuracy_pct: Optional[float] = 100.0

class LeaderboardUserOut(BaseModel):
    rank: int
    name: str
    xp: int
    level: int
    streak: int
    is_current_user: bool = False

@router.get("/leaderboard", response_model=List[LeaderboardUserOut])
def get_leaderboard(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Returns real database user rankings ordered by XP descending."""
    users = db.query(User).filter(User.xp > 0).order_by(User.xp.desc()).limit(50).all()
    
    results = []
    found_current = False

    for idx, u in enumerate(users, 1):
        is_me = (u.id == current_user.id)
        if is_me:
            found_current = True
        results.append(LeaderboardUserOut(
            rank=idx,
            name=u.full_name,
            xp=u.xp or 0,
            level=u.level or 1,
            streak=u.streak or 0,
            is_current_user=is_me
        ))

    if not found_current and current_user.xp is not None:
        results.append(LeaderboardUserOut(
            rank=len(results) + 1,
            name=current_user.full_name,
            xp=current_user.xp or 0,
            level=current_user.level or 1,
            streak=current_user.streak or 0,
            is_current_user=True
        ))

    return results

@router.post("/submit")
def submit_game_score(
    req: GameSubmitRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    xp_earned = max(15, req.score // 10)

    attempt = GameAttempt(
        user_id=current_user.id,
        game_type=req.game_type,
        score=req.score,
        xp_earned=xp_earned,
        accuracy_pct=req.accuracy_pct or 100.0
    )
    db.add(attempt)

    current_user.xp = (current_user.xp or 0) + xp_earned
    current_user.level = (current_user.xp // 100) + 1
    if not current_user.streak or current_user.streak == 0:
        current_user.streak = 1

    xp_tx = XPTransaction(
        user_id=current_user.id,
        amount=xp_earned,
        reason=f"Game Challenge: {req.game_type}"
    )
    db.add(xp_tx)

    db.commit()
    db.refresh(current_user)

    return {
        "message": f"Game results recorded! Earned +{xp_earned} XP",
        "xp_earned": xp_earned,
        "total_xp": current_user.xp,
        "level": current_user.level,
        "streak": current_user.streak
    }
