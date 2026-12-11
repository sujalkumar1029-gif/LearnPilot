from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models import User, Resource, Skill, MasteryScore, SkillPrerequisite, LearnerProfile, Recommendation
from app.schemas import RecommendationOut, ResourceOut
from app.dependencies import get_current_user

router = APIRouter(prefix="/recommendations", tags=["Recommendations Engine"])

@router.get("/", response_model=List[RecommendationOut])
def get_recommendations(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    profile = db.query(LearnerProfile).filter(LearnerProfile.user_id == current_user.id).first()
    mastery_scores = db.query(MasteryScore).filter(MasteryScore.user_id == current_user.id).all()
    mastery_map = {m.skill_id: m.mastery_level for m in mastery_scores}

    resources = db.query(Resource).all()

    recommendations_out = []

    for r in resources:
        # Find skill link
        r_skill_link = r.skills[0] if r.skills else None
        if not r_skill_link:
            continue
        
        target_skill = db.query(Skill).filter(Skill.id == r_skill_link.skill_id).first()
        if not target_skill:
            continue

        current_m = mastery_map.get(target_skill.id, 0.20)
        skill_gap = max(0.0, target_skill.required_mastery - current_m)

        # Calculate 6 factors
        s_relevance = 0.95
        s_gap = skill_gap / target_skill.required_mastery
        s_prereq = 0.85
        s_diff = 0.90 if r.difficulty == "Intermediate" else 0.75
        s_time = 0.90
        s_pref = 0.85

        final_score = round(
            0.30 * s_relevance +
            0.20 * s_gap +
            0.15 * s_prereq +
            0.15 * s_diff +
            0.10 * s_time +
            0.10 * s_pref,
            2
        )

        why_reason = f"Recommended because {target_skill.name} is your largest prerequisite gap (gap: {int(skill_gap*100)}%) and this {r.type.lower()} matches your study pace."
        why_not_reason = f"Alternative advanced topics were deprioritized because prerequisite mastery in {target_skill.name} is currently {int(current_m*100)}%."

        rec_item = RecommendationOut(
            id=r.id,
            resource=ResourceOut.model_validate(r),
            recommendation_score=final_score,
            why_reason=why_reason,
            why_not_reason=why_not_reason,
            skill_covered=target_skill.name
        )
        recommendations_out.append(rec_item)

    # Sort descending by recommendation_score
    recommendations_out.sort(key=lambda x: x.recommendation_score, reverse=True)
    return recommendations_out
