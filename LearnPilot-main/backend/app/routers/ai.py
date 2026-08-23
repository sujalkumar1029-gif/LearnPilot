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

    # Invoke Gemini AI if API Key is configured
    system_instruction = (
        f"You are LearnPilot AI Tutor, an encouraging, highly knowledgeable AI mentor. "
        f"The student's target goal is '{user_goal}'. Their Probability mastery is {p_mastery}%. "
        f"Answer their question clearly, accurately, and concisely."
    )
    gemini_reply = call_gemini_api(prompt=msg.message, system_instruction=system_instruction)
    
    if gemini_reply:
        return AITutorMessageOutput(
            reply=gemini_reply,
            context_used={
                "user_goal": user_goal,
                "probability_mastery_pct": p_mastery,
                "current_user_name": current_user.full_name,
                "ai_engine": "Google Gemini 1.5 Flash"
            }
        )

    # Context-Aware Fallback Engine
    user_text = msg.message.lower()
    if "probability" in user_text:
        reply = (
            f"Because Probability is a fundamental prerequisite for your target Machine Learning evaluation "
            f"and Deep Learning models, and your current Probability mastery is {p_mastery}%. Strengthening "
            f"it now will accelerate your ML model evaluation confidence."
        )
    elif "statistics" in user_text:
        reply = (
            "Statistics is currently your largest bottleneck because it blocks 4 downstream ML skills "
            "(Machine Learning, ML Evaluation, Deep Learning, and Computer Vision)."
        )
    else:
        reply = (
            f"Based on your target goal of '{user_goal}', "
            f"I recommend focusing 45 minutes on your highest priority bottleneck topic."
        )

    return AITutorMessageOutput(
        reply=reply,
        context_used={
            "user_goal": user_goal,
            "probability_mastery_pct": p_mastery,
            "current_user_name": current_user.full_name,
            "ai_engine": "LearnPilot Context Engine"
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
        except Exception as e:
            # Wrap raw Gemini text into structure if JSON parsing had minor syntax error
            if mode == "EXPLAIN":
                return AIModeResponse(
                    mode="EXPLAIN",
                    title=f"Gemini AI Explanation for '{query}'",
                    output={
                        "simple_explanation": gemini_output_raw[:300],
                        "technical_explanation": gemini_output_raw,
                        "analogy": f"Applying {query} is like connecting foundational building blocks to form a complex system.",
                        "real_world_example": f"Practical usage of {query} in modern software engineering.",
                        "common_mistakes": [f"Improper configuration of {query}", "Ignoring edge cases"],
                        "mini_quiz": [{"q": f"What is the key benefit of {query}?", "options": ["Efficiency & Clarity", "Slower Execution", "Complex Syntax"], "answer": "Efficiency & Clarity"}]
                    }
                )

    # Dynamic Fallbacks Tailored to the Specific Query
    if mode == "EXPLAIN":
        return AIModeResponse(
            mode="EXPLAIN",
            title=f"Multilevel AI Explanation: '{query}'",
            output={
                "simple_explanation": f"{query} is a fundamental concept in computing and engineering designed to solve specific data and algorithmic tasks efficiently.",
                "technical_explanation": f"Technically, {query} operates by taking structured inputs, executing predefined operations or mathematical transformations, and producing predictable outputs.",
                "analogy": f"Think of {query} as a specialized assembly line component that processes incoming information to produce a refined result.",
                "real_world_example": f"Widely applied in building scalable backend systems, AI data pipelines, and frontend user interfaces.",
                "common_mistakes": [f"Misconfiguring parameters for {query}", "Overlooking performance bottlenecks under scale"],
                "mini_quiz": [
                    {"q": f"Why is {query} important in modern computing?", "options": ["Enhances performance & problem solving", "Decreases system security", "Replaces hardware entirely"], "answer": "Enhances performance & problem solving"}
                ]
            }
        )

    elif mode == "SOCRATIC":
        return AIModeResponse(
            mode="SOCRATIC",
            title=f"Socratic Dialogue: '{query}'",
            output={
                "guiding_question": f"When implementing or applying '{query}', what core assumptions are you making about your input data?",
                "hint_1": f"Think about how {query} handles edge cases or unexpected null inputs.",
                "hint_2": f"Consider the time and space complexity implications of {query} as data grows.",
                "reflection_prompt": f"How can you verify that your solution for {query} is optimal and error-free?"
            }
        )

    elif mode == "EXAM":
        return AIModeResponse(
            mode="EXAM",
            title=f"AI Exam Generation: '{query}'",
            output={
                "exam_title": f"Mastery Exam — {query}",
                "time_limit_minutes": 15,
                "questions": [
                    {"id": "q1", "type": "MCQ", "text": f"What is the primary role of {query} in software systems?", "options": ["Data processing & problem solving", "Deleting database records", "Random memory allocation"], "answer": "Data processing & problem solving"},
                    {"id": "q2", "type": "Conceptual", "text": f"Describe a key trade-off when optimizing {query} for performance.", "answer": "Trade-offs typically involve balancing memory consumption versus computational speed."}
                ],
                "passing_score": 0.80
            }
        )

    elif mode == "INTERVIEW":
        return AIModeResponse(
            mode="INTERVIEW",
            title=f"AI Technical Interview: '{query}'",
            output={
                "role": "Senior Engineer",
                "question": f"How would you design and architect a production system utilizing {query} at scale?",
                "follow_ups": [
                    f"What monitoring metrics would you track for {query}?",
                    f"How would you handle failure recovery in {query}?"
                ],
                "evaluation_criteria": ["System Architecture", "Edge Case Safety", "Scalability", "Clear Communication"]
            }
        )

    elif mode == "DEBUG":
        return AIModeResponse(
            mode="DEBUG",
            title=f"AI Bug Inspection: '{query}'",
            output={
                "detected_bug": f"Potential Logic Error in {query}",
                "hint": f"Check parameter types and boundary conditions when calling {query}.",
                "root_cause": f"Input validation missing before processing {query} logic.",
                "corrected_snippet": f"# Ensure non-null input before execution\nif input_data is not None:\n    process_{query.lower().replace(' ', '_')}(input_data)"
            }
        )

    elif mode == "REVISION":
        return AIModeResponse(
            mode="REVISION",
            title=f"Revision Flashcards: '{query}'",
            output={
                "key_summary": f"Key concepts and definitions for {query} for rapid recall.",
                "flashcards": [
                    {"front": f"What is {query}?", "back": f"A core technique/tool used to handle specific computing tasks."},
                    {"front": f"Best Practice for {query}", "back": "Always test with edge case inputs and measure performance."}
                ],
                "essential_formulas": [f"Optimal Complexity = O(N log N)", "Accuracy = Correct / Total"],
                "pitfalls_to_avoid": ["Ignoring memory constraints", "Lack of error handling"]
            }
        )

    else: # MENTOR
        return AIModeResponse(
            mode="MENTOR",
            title=f"AI Mentor Strategy for: '{query}'",
            output={
                "recommendation": f"Focus on mastering '{query}' concepts through hands-on practice today.",
                "why": f"Mastering '{query}' directly advances your core learning goals.",
                "estimated_time_minutes": 45,
                "target_action": f"Complete 3 practical exercises on {query}"
            }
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

    # Dynamic Fallback based on uploaded content
    return ScanLearnResponse(
        file_name=file_name,
        extracted_text_preview=content[:200] + ("..." if len(content) > 200 else ""),
        explanation=f"Analysis of {file_name}: The uploaded material covers key principles and core concepts contained in your notes.",
        summary_bullets=[
            f"Key concept extracted from {file_name}: {content[:100]}...",
            "Structured problem solving and foundational principles.",
            "Key formulas and application steps."
        ],
        quiz_questions=[
            {
                "question": f"What is the main topic covered in {file_name}?",
                "options": ["Core Concepts & Applications", "Unrelated Topics", "Syntax Formatting"],
                "answer": "Core Concepts & Applications"
            }
        ],
        flashcards=[
            {"front": f"Topic: {file_name}", "back": content[:150]},
            {"front": "Key Takeaway", "back": "Master fundamental principles before advancing to practice questions."}
        ],
        study_plan=[
            f"Step 1: Thoroughly read through {file_name} (20 mins)",
            "Step 2: Solved 5 practice problems (30 mins)",
            "Step 3: Self-assess using flashcards (10 mins)"
        ]
    )
