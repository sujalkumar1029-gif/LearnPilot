from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime, timezone, timedelta
from app.database import get_db
from app.models import User, MasteryScore, LearnerProfile, Skill, AssessmentAttempt, RetentionRecord, LearningSession
from app.dependencies import get_current_user

router = APIRouter(prefix="/progress", tags=["Progress & Readiness Engine"])

@router.get("/summary")
def get_progress_summary(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    profile = db.query(LearnerProfile).filter(LearnerProfile.user_id == current_user.id).first()
    mastery_scores = db.query(MasteryScore).filter(MasteryScore.user_id == current_user.id).all()
    attempts = db.query(AssessmentAttempt).filter(AssessmentAttempt.user_id == current_user.id).all()
    user_sessions = db.query(LearningSession).filter(LearningSession.user_id == current_user.id).all()

    has_baseline = len(attempts) > 0 or len(mastery_scores) > 0

    if not has_baseline:
        # Fresh user without baseline assessment data
        return {
            "target_role": profile.destination if profile and profile.destination else (profile.target_role if profile else "AI / ML Engineer"),
            "deadline": profile.deadline if profile else "6 months",
            "has_baseline": False,
            "outcome_readiness_pct": 0,
            "readiness_status": "Not assessed yet",
            "disclaimer": "Internal readiness model estimate based on multi-factor telemetry. Not a guarantee of employment.",
            "readiness_breakdown": {
                "skill_mastery_pct": 0,
                "assessment_pct": 0,
                "project_evidence_pct": 0,
                "consistency_pct": 0,
                "prerequisites_pct": 0,
                "interview_readiness_pct": 0
            },
            "next_best_action": {
                "action_title": "Complete Baseline Diagnostic Assessment",
                "category": "Baseline Assessment",
                "estimated_minutes": 15,
                "goal_impact": "CRITICAL",
                "skill_gap": "UNKNOWN",
                "prerequisites_status": "READY",
                "reason": "Complete your baseline assessment to determine your current position and unlock your readiness score."
            },
            "retention_record": None,
            "learning_debt": {
                "learning_debt_score": 0,
                "breakdown": {
                    "overdue_revisions": 0,
                    "failed_assessments": 0,
                    "missed_practice_sessions": 0,
                    "skipped_prerequisites": 0
                }
            }
        }

    # Calculate Skill Mastery %
    avg_mastery = sum(m.mastery_level for m in mastery_scores) / max(len(mastery_scores), 1)
    skill_mastery_pct = int(avg_mastery * 100)

    # Assessment Performance %
    passed_attempts = [a for a in attempts if a.passed]
    assessment_pct = int((len(passed_attempts) / len(attempts)) * 100) if attempts else 0

    # Project Evidence % based on completed user projects
    project_pct = 0

    # Consistency % based on active sessions & streak
    consistency_pct = min(100, (current_user.streak or 0) * 10 + len(user_sessions) * 5)

    # Prerequisites completion %
    completed_mastery = [m for m in mastery_scores if m.status == "Completed" or m.mastery_level >= 0.75]
    prerequisites_pct = int((len(completed_mastery) / max(len(mastery_scores), 1)) * 100)

    interview_pct = int((skill_mastery_pct + assessment_pct) / 2)

    # Outcome Readiness Formula
    outcome_readiness_pct = int(
        0.30 * skill_mastery_pct +
        0.20 * assessment_pct +
        0.15 * project_pct +
        0.15 * consistency_pct +
        0.10 * prerequisites_pct +
        0.10 * interview_pct
    )

    # Find lowest mastery skill for next best action
    lowest_skill = min(mastery_scores, key=lambda m: m.mastery_level) if mastery_scores else None
    next_action_title = f"Practice {lowest_skill.skill.name}" if (lowest_skill and lowest_skill.skill) else "Start Learning Session"
    next_reason = f"Your current mastery in {lowest_skill.skill.name} is {int(lowest_skill.mastery_level*100)}%. Targeted practice will accelerate your route." if (lowest_skill and lowest_skill.skill) else "Continue your learning path."

    return {
        "target_role": profile.destination if profile and profile.destination else (profile.target_role if profile else "AI / ML Engineer"),
        "deadline": profile.deadline if profile else "6 months",
        "has_baseline": True,
        "outcome_readiness_pct": outcome_readiness_pct,
        "readiness_status": f"{outcome_readiness_pct}% Ready",
        "disclaimer": "Internal readiness model estimate based on multi-factor telemetry. Not a guarantee of employment.",
        "readiness_breakdown": {
            "skill_mastery_pct": skill_mastery_pct,
            "assessment_pct": assessment_pct,
            "project_evidence_pct": project_pct,
            "consistency_pct": consistency_pct,
            "prerequisites_pct": prerequisites_pct,
            "interview_readiness_pct": interview_pct
        },
        "next_best_action": {
            "action_title": next_action_title,
            "category": "Practice / Learning",
            "estimated_minutes": 20,
            "goal_impact": "HIGH",
            "skill_gap": "HIGH" if (lowest_skill and lowest_skill.mastery_level < 0.5) else "MEDIUM",
            "prerequisites_status": "READY",
            "reason": next_reason
        },
        "retention_record": None,
        "learning_debt": {
            "learning_debt_score": max(0, len(attempts) - len(passed_attempts)),
            "breakdown": {
                "overdue_revisions": 0,
                "failed_assessments": len(attempts) - len(passed_attempts),
                "missed_practice_sessions": 0,
                "skipped_prerequisites": 0
            }
        }
    }
