from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User, Skill, MasteryScore, LearnerProfile
from app.schemas import SimulatorRequest, SimulatorResponse
from app.dependencies import get_current_user

router = APIRouter(prefix="/simulator", tags=["What-If Simulator"])

@router.post("/simulate", response_model=SimulatorResponse)
def run_simulation(
    req: SimulatorRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    profile = db.query(LearnerProfile).filter(LearnerProfile.user_id == current_user.id).first()
    curr_hours = profile.weekly_hours if profile else 7.0

    all_skills = db.query(Skill).all()
    mastery_scores = db.query(MasteryScore).filter(MasteryScore.user_id == current_user.id).all()
    mastery_map = {m.skill_id: m.mastery_level for m in mastery_scores}

    # Filter out skipped skills if specified
    active_skills = [s for s in all_skills if s.id not in (req.skipped_skill_ids or [])]

    # Calculate remaining total hours needed
    total_needed_hours = 0.0
    for s in active_skills:
        current_m = mastery_map.get(s.id, 0.10)
        gap = max(0.0, s.required_mastery - current_m)
        total_needed_hours += s.estimated_hours * gap

    # Current path calculation
    curr_weeks = int(total_needed_hours / max(curr_hours, 1.0))
    sim_hours = max(req.weekly_study_hours, 1.0)
    sim_weeks = int(total_needed_hours / sim_hours)

    # Base readiness calculations
    avg_mastery = sum(mastery_map.values()) / max(len(mastery_map), 1)
    curr_readiness = round(min(1.0, avg_mastery + 0.15) * 100, 1)

    # Simulated readiness shift based on hours & time
    hour_factor = (sim_hours / max(curr_hours, 1.0)) * 0.05
    sim_readiness = round(min(100.0, curr_readiness + (hour_factor * 100)), 1)

    time_saved = max(0, curr_weeks - sim_weeks)
    readiness_delta = round(sim_readiness - curr_readiness, 1)

    return SimulatorResponse(
        current_weekly_hours=curr_hours,
        simulated_weekly_hours=sim_hours,
        current_weeks_to_finish=curr_weeks,
        simulated_weeks_to_finish=sim_weeks,
        current_readiness_pct=curr_readiness,
        simulated_readiness_pct=sim_readiness,
        time_saved_weeks=time_saved,
        readiness_delta_pct=readiness_delta
    )
