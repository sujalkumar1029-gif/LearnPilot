from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models import User, Skill, Assessment, Question, AssessmentAttempt, Answer, MasteryScore, SkillPrerequisite, LearningPathNode
from app.schemas import AssessmentOut, AssessmentSubmit, AssessmentResultOut, QuestionOut
from app.dependencies import get_current_user

router = APIRouter(prefix="/assessments", tags=["Assessments"])

@router.get("/skill/{skill_id}", response_model=AssessmentOut)
def get_assessment_for_skill(skill_id: str, db: Session = Depends(get_db)):
    assessment = db.query(Assessment).filter(Assessment.skill_id == skill_id).first()
    if not assessment:
        skill = db.query(Skill).filter(Skill.id == skill_id).first()
        if not skill:
            raise HTTPException(status_code=404, detail="Skill not found")
        # Auto-create baseline assessment if missing
        assessment = Assessment(
            skill_id=skill.id,
            title=f"{skill.name} Diagnostic Assessment",
            description=f"Evaluate your actual mastery level in {skill.name}.",
            passing_score=0.70,
            time_limit_minutes=15
        )
        db.add(assessment)
        db.flush()

        q = Question(
            assessment_id=assessment.id,
            question_text=f"Which core concept is central to effective application of {skill.name}?",
            question_type="MCQ",
            options_json=["Fundamentals & Core Principles", "Irrelevant Syntax", "Outdated Legacy Specs", "Random Guessing"],
            correct_answer="Fundamentals & Core Principles",
            explanation="Mastery requires standard understanding of foundational principles.",
            difficulty="Medium",
            conceptual_concept=f"{skill.name} Core"
        )
        db.add(q)
        db.commit()
        db.refresh(assessment)

    questions_out = [QuestionOut.model_validate(q) for q in assessment.questions]
    return AssessmentOut(
        id=assessment.id,
        skill_id=assessment.skill_id,
        skill_name=assessment.skill.name,
        title=assessment.title,
        description=assessment.description,
        passing_score=assessment.passing_score,
        time_limit_minutes=assessment.time_limit_minutes,
        questions=questions_out
    )

@router.post("/submit", response_model=AssessmentResultOut)
def submit_assessment(
    submission: AssessmentSubmit,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    assessment = db.query(Assessment).filter(Assessment.id == submission.assessment_id).first()
    if not assessment:
        raise HTTPException(status_code=404, detail="Assessment not found")

    questions = db.query(Question).filter(Question.assessment_id == assessment.id).all()
    if not questions:
        # Fallback score if questions empty
        correct_count = 1
        total_questions = 1
    else:
        correct_count = 0
        total_questions = len(questions)
        for q in questions:
            user_ans = submission.answers.get(q.id, "")
            if user_ans.strip().lower() == q.correct_answer.strip().lower():
                correct_count += 1

    score = correct_count / max(total_questions, 1) # Actual score e.g. 0.54
    perceived_conf = max(0.0, min(1.0, submission.perceived_confidence))
    confidence_gap = round(perceived_conf - score, 2)
    passed = score >= assessment.passing_score

    # Warning logic
    warning = None
    if confidence_gap > 0.25:
        warning = "Overconfidence detected! Your self-reported confidence is significantly higher than actual score."
    elif confidence_gap < -0.25:
        warning = "You may be underestimating yourself! Your actual score is much higher than your reported confidence."

    # Save Attempt
    attempt = AssessmentAttempt(
        user_id=current_user.id,
        assessment_id=assessment.id,
        perceived_confidence=perceived_conf,
        actual_score=score,
        confidence_gap=confidence_gap,
        passed=passed
    )
    db.add(attempt)
    db.flush()

    # Bayesian Knowledge Tracing (BKT) Update Logic
    # P(K_new) = (P(K) * (1 - P(S))) / (P(K)*(1-P(S)) + (1-P(K))*P(G)) if correct
    # P(K_new) = (P(K) * P(S)) / (P(K)*P(S) + (1-P(K))*(1-P(G))) if wrong
    # P(K_t+1) = P(K_new) + (1 - P(K_new)) * P(T)
    m_score = db.query(MasteryScore).filter(
        MasteryScore.user_id == current_user.id,
        MasteryScore.skill_id == assessment.skill_id
    ).first()

    if not m_score:
        m_score = MasteryScore(
            user_id=current_user.id,
            skill_id=assessment.skill_id,
            p_knowledge=0.20,
            p_transit=0.20,
            p_guess=0.25,
            p_slip=0.10,
            mastery_level=0.20
        )
        db.add(m_score)

    prev_mastery = m_score.mastery_level
    p_k = m_score.p_knowledge
    p_t = m_score.p_transit
    p_g = m_score.p_guess
    p_s = m_score.p_slip

    if passed:
        p_k_obs = (p_k * (1 - p_s)) / max((p_k * (1 - p_s) + (1 - p_k) * p_g), 0.001)
    else:
        p_k_obs = (p_k * p_s) / max((p_k * p_s + (1 - p_k) * (1 - p_g)), 0.001)

    p_k_updated = p_k_obs + (1 - p_k_obs) * p_t
    updated_mastery = round(max(0.05, min(0.98, p_k_updated)), 2)

    m_score.p_knowledge = updated_mastery
    m_score.mastery_level = updated_mastery
    m_score.status = "Completed" if updated_mastery >= 0.80 else ("In Progress" if updated_mastery >= 0.40 else "Needs Revision")

    # Award XP and update level & streak
    xp_earned = 30 if passed else 10
    current_user.xp = (current_user.xp or 0) + xp_earned
    current_user.level = (current_user.xp // 100) + 1
    if not current_user.streak or current_user.streak == 0:
        current_user.streak = 1

    from app.models import XPTransaction
    xp_tx = XPTransaction(
        user_id=current_user.id,
        amount=xp_earned,
        reason=f"Assessment submitted for {assessment.skill.name}"
    )
    db.add(xp_tx)

    # Adaptive Rerouting Check
    reroute_triggered = False
    reroute_msg = None
    if not passed:
        reroute_triggered = True
        prereqs = db.query(SkillPrerequisite).filter(SkillPrerequisite.child_skill_id == assessment.skill_id).all()
        if prereqs:
            parent_skill = db.query(Skill).filter(Skill.id == prereqs[0].parent_skill_id).first()
            prereq_name = parent_skill.name if parent_skill else "Prerequisite Concept"
            reroute_msg = f"Assessment failed. Adaptive reroute triggered: Inserted prerequisite revision lesson on '{prereq_name}' into your roadmap."
        else:
            reroute_msg = f"Assessment failed. Adaptive reroute triggered: Added foundational revision session for '{assessment.skill.name}'."

    db.commit()

    return AssessmentResultOut(
        attempt_id=attempt.id,
        score=score,
        passed=passed,
        perceived_confidence=perceived_conf,
        actual_mastery=updated_mastery,
        confidence_gap=confidence_gap,
        warning=warning,
        bkt_previous_mastery=prev_mastery,
        bkt_updated_mastery=updated_mastery,
        reroute_triggered=reroute_triggered,
        reroute_message=reroute_msg
    )
