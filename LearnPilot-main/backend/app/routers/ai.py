import json
import re
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User, Skill, MasteryScore, LearnerProfile, SkillPrerequisite
from app.schemas import (
    OnboardingInterviewInput, OnboardingStructuredOutput,
    AITutorMessageInput, AITutorMessageOutput,
    SkipOrLearnRequest, SkipOrLearnResponse,
    AIModeRequest, AIModeResponse,
    ScanLearnRequest, ScanLearnResponse
)
from app.dependencies import get_current_user
from app.services.gemini_service import call_gemini_api
from app.services.smart_ai_engine import (
    generate_smart_tutor_response,
    generate_smart_mode_response,
    generate_smart_scan_learn
)

router = APIRouter(prefix="/ai", tags=["AI & Context-Aware Engine"])

@router.post("/onboarding-interview", response_model=OnboardingStructuredOutput)
def parse_onboarding_interview(input_data: OnboardingInterviewInput):
    raw = input_data.raw_prompt.lower()

    # Try Gemini extraction if available
    gemini_resp = call_gemini_api(
        prompt=input_data.raw_prompt,
        system_instruction="Extract onboarding goals, deadline, available hours per week, current known skills, and weak skills as clean JSON with keys: goal, deadline, available_hours, current_skills, weak_skills."
    )
    
    if gemini_resp:
        try:
            # Clean JSON codeblock if present
            cleaned = gemini_resp.strip()
            if cleaned.startswith("```json"):
                cleaned = cleaned[7:]
            if cleaned.startswith("```"):
                cleaned = cleaned[3:]
            if cleaned.endswith("```"):
                cleaned = cleaned[:-3]
            parsed = json.loads(cleaned.strip())
            return OnboardingStructuredOutput(
                goal=parsed.get("goal", "AI/ML Engineer"),
                deadline=parsed.get("deadline", "6 months"),
                available_hours=float(parsed.get("available_hours", 10.0)),
                current_skills=parsed.get("current_skills", ["Python"]),
                weak_skills=parsed.get("weak_skills", ["Statistics"]),
                learning_preferences=["Interactive Exercises", "Project-Based Learning"]
            )
        except Exception:
            pass

    # Standard Rule-Based Parser Fallback
    goal = "AI/ML Engineer"
    if "full stack" in raw or "fullstack" in raw:
        goal = "Full Stack Engineer"
    elif "data scientist" in raw:
        goal = "Data Scientist"

    deadline = "6 months"
    if "3 months" in raw:
        deadline = "3 months"
    elif "1 year" in raw or "12 months" in raw:
        deadline = "12 months"

    hours = 10.0
    for token in raw.split():
        if token.isdigit():
            val = float(token)
            if 1 <= val <= 80:
                hours = val
                break

    known = []
    if "python" in raw: known.append("Python")
    if "sql" in raw: known.append("SQL")
    if "git" in raw: known.append("Git")

    weak = []
    if "stat" in raw or "statistics" in raw: weak.append("Statistics")
    if "dsa" in raw or "data structures" in raw: weak.append("DSA")
    if "machine learning" in raw or "ml" in raw: weak.append("Machine Learning")

    return OnboardingStructuredOutput(
        goal=goal,
        deadline=deadline,
        available_hours=hours,
        current_skills=known if known else ["Python"],
        weak_skills=weak if weak else ["Statistics"],
        learning_preferences=["Interactive Exercises", "Project-Based Learning"]
    )

@router.post("/tutor", response_model=AITutorMessageOutput)
def context_aware_tutor(
    msg: AITutorMessageInput,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    profile = db.query(LearnerProfile).filter(LearnerProfile.user_id == current_user.id).first()
    user_goal = profile.target_role if profile else "AI/ML Engineer"

    prob_score = db.query(MasteryScore).join(Skill).filter(
        MasteryScore.user_id == current_user.id,
        Skill.name == "Probability"
    ).first()
    p_mastery = int(prob_score.mastery_level * 100) if prob_score else 48

    # Invoke Gemini AI if API Key is configured & active
    system_instruction = (
        f"You are LearnPilot AI Tutor, an encouraging, highly knowledgeable AI mentor. "
        f"The student's target goal is '{user_goal}'. Their Probability mastery is {p_mastery}%. "
        f"Answer their question clearly, accurately, and concisely with practical explanations."
    )
    gemini_reply = call_gemini_api(prompt=msg.message, system_instruction=system_instruction)
    
    if gemini_reply:
        return AITutorMessageOutput(
            reply=gemini_reply,
            context_used={
                "user_goal": user_goal,
                "probability_mastery_pct": p_mastery,
                "current_user_name": current_user.full_name,
                "ai_engine": "Google Gemini AI"
            }
        )

    # Dynamic Smart AI Engine Fallback (Guarantees unique, topic-tailored answers)
    reply = generate_smart_tutor_response(user_query=msg.message, user_goal=user_goal, p_mastery=p_mastery)

    return AITutorMessageOutput(
        reply=reply,
        context_used={
            "user_goal": user_goal,
            "probability_mastery_pct": p_mastery,
            "current_user_name": current_user.full_name,
            "ai_engine": "LearnPilot Smart Engine"
        }
    )

@router.post("/skip-or-learn", response_model=SkipOrLearnResponse)
def skip_or_learn_engine(
    req: SkipOrLearnRequest,
    db: Session = Depends(get_db)
):
    skill = db.query(Skill).filter(Skill.name.ilike(f"%{req.skill_name}%")).first()
    skill_name = skill.name if skill else req.skill_name

    if "linear algebra" in skill_name.lower():
        return SkipOrLearnResponse(
            skill_name=skill_name,
            importance="Medium",
            immediate_impact="Low",
            downstream_impact="High",
            recommendation_text="Do not learn the complete topic. Learn essential sub-topics required for ML matrices.",
            topics_to_learn=["Vectors", "Matrices", "Eigenvalues & Eigenvectors"],
            topics_to_skip=["Abstract Vector Spaces", "Complex Proofs", "Linear Transformations Proofs"]
        )

    return SkipOrLearnResponse(
        skill_name=skill_name,
        importance="High",
        immediate_impact="High",
        downstream_impact="High",
        recommendation_text=f"Do not skip {skill_name} completely. It is required for core progress.",
        topics_to_learn=[f"{skill_name} Fundamentals", f"{skill_name} Core Applications"],
        topics_to_skip=[f"Advanced Theoretical {skill_name}"]
    )

@router.post("/mode", response_model=AIModeResponse)
def run_ai_mode(
    req: AIModeRequest,
    db: Session = Depends(get_db)
):
    mode = req.mode.upper()
    query = req.query.strip()

    # Try Gemini Live AI response if configured
    mode_schemas = {
        "EXPLAIN": '{"simple_explanation": "...", "technical_explanation": "...", "analogy": "...", "real_world_example": "...", "common_mistakes": ["..."], "mini_quiz": [{"q": "...", "options": ["..."], "answer": "..."}]}',
        "SOCRATIC": '{"guiding_question": "...", "hint_1": "...", "hint_2": "...", "reflection_prompt": "..."}',
        "EXAM": '{"exam_title": "...", "time_limit_minutes": 15, "questions": [{"id": "q1", "type": "MCQ", "text": "...", "options": ["..."], "answer": "..."}], "passing_score": 0.80}',
        "INTERVIEW": '{"role": "...", "question": "...", "follow_ups": ["..."], "evaluation_criteria": ["..."]}',
        "DEBUG": '{"detected_bug": "...", "hint": "...", "root_cause": "...", "corrected_snippet": "..."}',
        "REVISION": '{"key_summary": "...", "flashcards": [{"front": "...", "back": "..."}], "essential_formulas": ["..."], "pitfalls_to_avoid": ["..."]}',
        "MENTOR": '{"recommendation": "...", "why": "...", "estimated_time_minutes": 30, "target_action": "..."}'
    }

    schema_template = mode_schemas.get(mode, '{"explanation": "..."}')
    gemini_prompt = f"Topic/Query: '{query}'. Provide a detailed {mode} analysis for '{query}'."
    sys_instruction = (
        f"You are LearnPilot AI Core executing in '{mode}' mode. "
        f"You MUST output valid, raw JSON with NO markdown text surrounding it matching this EXACT JSON schema: {schema_template}"
    )
    gemini_output_raw = call_gemini_api(prompt=gemini_prompt, system_instruction=sys_instruction)

    if gemini_output_raw:
        try:
            match = re.search(r'\{.*\}', gemini_output_raw, re.DOTALL)
            if match:
                cleaned = match.group(0).strip()
                parsed_json = json.loads(cleaned)
                return AIModeResponse(
                    mode=mode,
                    title=f"Gemini AI {mode}: {query}",
                    output=parsed_json
                )
        except Exception:
            pass

    # Dynamic Smart AI Engine Response
    smart_output = generate_smart_mode_response(mode=mode, query=query)
    return AIModeResponse(
        mode=mode,
        title=f"LearnPilot AI {mode}: {query}",
        output=smart_output
    )

@router.post("/scan-learn", response_model=ScanLearnResponse)
def scan_and_learn(req: ScanLearnRequest):
    content = req.raw_text or "Sample textbook notes on Neural Network Backpropagation and Matrix Gradient Descent."
    file_name = req.file_name or "uploaded_notes.png"

    # Try Gemini analysis if API Key is set
    sys_instruction = (
        "You are LearnPilot OCR & Vision AI. Analyze the provided study material, textbook notes, or page text. "
        "Return RAW JSON with NO markdown text wrapping matching this EXACT JSON schema: "
        '{"explanation": "...", "summary_bullets": ["..."], "quiz_questions": [{"question": "...", "options": ["..."], "answer": "..."}], "flashcards": [{"front": "...", "back": "..."}], "study_plan": ["..."]}'
    )
    gemini_analysis = call_gemini_api(prompt=f"Uploaded File: '{file_name}'\nContent:\n{content}", system_instruction=sys_instruction)
    if gemini_analysis:
        try:
            match = re.search(r'\{.*\}', gemini_analysis, re.DOTALL)
            if match:
                cleaned = match.group(0).strip()
                parsed = json.loads(cleaned)
                return ScanLearnResponse(
                    file_name=file_name,
                    extracted_text_preview=content[:200] + ("..." if len(content) > 200 else ""),
                    explanation=parsed.get("explanation", gemini_analysis[:300]),
                    summary_bullets=parsed.get("summary_bullets", [f"Core principles extracted from {file_name}."]),
                    quiz_questions=parsed.get("quiz_questions", []),
                    flashcards=parsed.get("flashcards", []),
                    study_plan=parsed.get("study_plan", ["Step 1: Review notes", "Step 2: Practice quiz"])
                )
        except Exception:
            pass

    # Dynamic Smart AI Engine Analysis
    smart_scan = generate_smart_scan_learn(content=content, file_name=file_name)
    return ScanLearnResponse(
        file_name=smart_scan["file_name"],
        extracted_text_preview=smart_scan["extracted_text_preview"],
        explanation=smart_scan["explanation"],
        summary_bullets=smart_scan["summary_bullets"],
        quiz_questions=smart_scan["quiz_questions"],
        flashcards=smart_scan["flashcards"],
        study_plan=smart_scan["study_plan"]
    )
