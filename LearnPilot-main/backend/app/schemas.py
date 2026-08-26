from pydantic import BaseModel, EmailStr, Field
from typing import List, Optional, Dict, Any
from datetime import datetime

# Auth & User Schemas
class UserRegister(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6)
    full_name: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user_id: str
    email: str
    full_name: str
    student_id: Optional[str] = None
    xp: int = 0
    streak: int = 0
    level: int = 1
    onboarding_completed: bool = False

class UserOut(BaseModel):
    id: str
    email: str
    username: Optional[str] = None
    student_id: str
    full_name: str
    role: str
    account_type: str = "Student"
    account_status: str = "Active"
    xp: int = 0
    streak: int = 0
    level: int = 1
    onboarding_completed: bool = False
    created_at: datetime

    class Config:
        from_attributes = True

# Academic Profile Schemas
class AcademicProfileUpdate(BaseModel):
    degree: Optional[str] = None
    college: Optional[str] = None
    branch: Optional[str] = None
    current_year: Optional[str] = None
    current_semester: Optional[str] = None
    cgpa: Optional[float] = None
    target_cgpa: Optional[float] = None
    graduation_year: Optional[str] = None
    academic_goals_json: Optional[List[str]] = None
    target_examinations_json: Optional[List[str]] = None

class AcademicProfileOut(BaseModel):
    id: str
    user_id: str
    degree: Optional[str] = "B.Tech"
    college: Optional[str] = "Computer Science Institute"
    branch: Optional[str] = "Computer Science & Engineering"
    current_year: Optional[str] = "3rd Year"
    current_semester: Optional[str] = "6th Semester"
    cgpa: Optional[float] = 8.5
    target_cgpa: Optional[float] = 9.0
    graduation_year: Optional[str] = "2027"
    academic_goals_json: List[str] = []
    target_examinations_json: List[str] = []

    class Config:
        from_attributes = True

# AI Preferences Schemas
class AIPreferencesUpdate(BaseModel):
    learning_pace: Optional[str] = None
    difficulty: Optional[str] = None
    explanation_style: Optional[str] = None
    language: Optional[str] = None
    personalized_recommendations: Optional[bool] = None
    weak_topic_detection: Optional[bool] = None
    daily_planning: Optional[bool] = None
    ai_study_assistant: Optional[bool] = None
    exam_mode: Optional[bool] = None
    career_recommendations: Optional[bool] = None

class AIPreferencesOut(BaseModel):
    id: str
    user_id: str
    learning_pace: str = "Normal"
    difficulty: str = "Intermediate"
    explanation_style: str = "Example-based"
    language: str = "English"
    personalized_recommendations: bool = True
    weak_topic_detection: bool = True
    daily_planning: bool = True
    ai_study_assistant: bool = True
    exam_mode: bool = False
    career_recommendations: bool = True

    class Config:
        from_attributes = True

# User Settings Schemas
class UserSettingsUpdate(BaseModel):
    appearance_theme: Optional[str] = None
    email_notifications: Optional[bool] = None

class UserSettingsOut(BaseModel):
    id: str
    user_id: str
    appearance_theme: str = "dark"
    email_notifications: bool = True

    class Config:
        from_attributes = True

# Security & Account Schemas
class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str = Field(min_length=6)

class SessionOut(BaseModel):
    id: str
    device_info: str
    ip_address: str
    location: str
    is_active: bool
    login_time: datetime

    class Config:
        from_attributes = True

class OnboardingWizardSubmit(BaseModel):
    full_name: str
    degree: str
    college: str
    branch: str
    current_year: str
    current_semester: str
    goals: List[str]
    current_skills: List[str]
    daily_study_hours: float
    preferred_language: str
    learning_pace: str
    explanation_style: str
    target_career: str

# Profile Schemas
class ProfileUpdate(BaseModel):
    target_role: Optional[str] = None
    destination: Optional[str] = None
    current_level: Optional[str] = None
    deadline: Optional[str] = None
    weekly_hours: Optional[float] = None
    daily_learning_minutes: Optional[int] = None
    current_skills_json: Optional[List[str]] = None
    weak_skills_json: Optional[List[str]] = None
    learning_preferences_json: Optional[Dict[str, Any]] = None
    learning_style_json: Optional[List[str]] = None
    confidence_level: Optional[float] = None
    onboarding_completed: Optional[bool] = None

class ProfileOut(BaseModel):
    id: str
    user_id: str
    target_role: Optional[str] = None
    destination: Optional[str] = None
    current_level: Optional[str] = None
    deadline: Optional[str] = None
    weekly_hours: float = 10.0
    daily_learning_minutes: int = 30
    current_skills_json: List[str] = []
    weak_skills_json: List[str] = []
    learning_preferences_json: Dict[str, Any] = {}
    learning_style_json: List[str] = []
    confidence_level: float = 0.7
    onboarding_completed: bool = False

    class Config:
        from_attributes = True

# Goal Schemas
class GoalCreate(BaseModel):
    title: str
    description: Optional[str] = None
    target_readiness: Optional[float] = 0.85

class GoalOut(BaseModel):
    id: str
    user_id: str
    title: str
    description: Optional[str]
    target_readiness: float
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True

# Skill Schemas
class SkillOut(BaseModel):
    id: str
    name: str
    category: str
    description: Optional[str]
    required_mastery: float
    difficulty_level: str
    estimated_hours: float
    assessment_topics_json: Optional[List[str]] = []

    class Config:
        from_attributes = True

class PrerequisiteOut(BaseModel):
    parent_skill_id: str
    parent_skill_name: str
    child_skill_id: str
    child_skill_name: str
    strength: float

class SkillGraphNode(BaseModel):
    id: str
    name: str
    category: str
    difficulty: str
    mastery: float
    status: str # Completed, In Progress, Needs Revision, Locked, Available
    required_mastery: float

class SkillGraphEdge(BaseModel):
    source: str
    target: str

class SkillGraphOut(BaseModel):
    nodes: List[SkillGraphNode]
    edges: List[SkillGraphEdge]

# Mastery & Confidence Schemas
class MasteryScoreOut(BaseModel):
    skill_id: str
    skill_name: str
    p_knowledge: float
    mastery_level: float
    status: str
    last_updated: datetime

    class Config:
        from_attributes = True

class ConfidenceGapOut(BaseModel):
    skill_name: str
    perceived_confidence: float
    actual_mastery: float
    confidence_gap: float
    status_warning: Optional[str] = None

# Assessment Schemas
class QuestionOut(BaseModel):
    id: str
    question_text: str
    question_type: str
    options_json: Optional[List[str]]
    difficulty: str
    conceptual_concept: Optional[str]

    class Config:
        from_attributes = True

class AssessmentOut(BaseModel):
    id: str
    skill_id: str
    skill_name: str
    title: str
    description: Optional[str]
    passing_score: float
    time_limit_minutes: int
    questions: List[QuestionOut] = []

    class Config:
        from_attributes = True

class AssessmentSubmit(BaseModel):
    assessment_id: str
    perceived_confidence: float # e.g. 0.90 (90%)
    answers: Dict[str, str]      # question_id -> user_answer

class AssessmentResultOut(BaseModel):
    attempt_id: str
    score: float                # Actual score 0.0 - 1.0
    passed: bool
    perceived_confidence: float
    actual_mastery: float
    confidence_gap: float
    warning: Optional[str]
    bkt_previous_mastery: float
    bkt_updated_mastery: float
    reroute_triggered: bool
    reroute_message: Optional[str]

# Resource & Recommendation Schemas
class ResourceOut(BaseModel):
    id: str
    title: str
    url: str
    type: str
    difficulty: str
    estimated_minutes: int

    class Config:
        from_attributes = True

class RecommendationOut(BaseModel):
    id: str
    resource: ResourceOut
    recommendation_score: float
    why_reason: str
    why_not_reason: Optional[str]
    skill_covered: str

# Roadmap & Simulator Schemas
class LearningPathNodeOut(BaseModel):
    id: str
    skill_id: str
    skill_name: str
    step_order: int
    status: str
    estimated_hours: float
    weekly_milestone: int
    is_rerouted: bool
    reroute_reason: Optional[str]

class LearningPathOut(BaseModel):
    id: str
    goal_name: str
    total_hours_estimated: float
    target_completion_weeks: int
    nodes: List[LearningPathNodeOut]

class SimulatorRequest(BaseModel):
    weekly_study_hours: float = 10.0
    target_deadline_months: float = 6.0
    difficulty_preference: Optional[str] = "Balanced"
    skipped_skill_ids: Optional[List[str]] = []

class SimulatorResponse(BaseModel):
    current_weekly_hours: float
    simulated_weekly_hours: float
    current_weeks_to_finish: int
    simulated_weeks_to_finish: int
    current_readiness_pct: float
    simulated_readiness_pct: float
    time_saved_weeks: int
    readiness_delta_pct: float

# AI Tutor & Onboarding Schemas
class OnboardingInterviewInput(BaseModel):
    raw_prompt: str # e.g. "I want to become an AI/ML engineer in 6 months. I know basic Python, but am weak in stats and DSA. I study 10 hours a week."

class OnboardingStructuredOutput(BaseModel):
    goal: str
    deadline: str
    available_hours: float
    current_skills: List[str]
    weak_skills: List[str]
    learning_preferences: List[str]

class AITutorMessageInput(BaseModel):
    message: str
    current_skill_context: Optional[str] = None

class AITutorMessageOutput(BaseModel):
    reply: str
    context_used: Dict[str, Any]

class SkipOrLearnRequest(BaseModel):
    skill_name: str

class SkipOrLearnResponse(BaseModel):
    skill_name: str
    importance: str
    immediate_impact: str
    downstream_impact: str
    recommendation_text: str
    topics_to_learn: List[str]
    topics_to_skip: List[str]

class AIModeRequest(BaseModel):
    mode: str # EXPLAIN, SOCRATIC, EXAM, INTERVIEW, DEBUG, REVISION, MENTOR
    query: str
    context: Optional[Dict[str, Any]] = None

class AIModeResponse(BaseModel):
    mode: str
    title: str
    output: Dict[str, Any]

class ScanLearnRequest(BaseModel):
    raw_text: Optional[str] = None
    file_name: Optional[str] = None
    file_type: Optional[str] = "note" # note, textbook, code, pdf, image

class ScanLearnResponse(BaseModel):
    file_name: str
    extracted_text_preview: str
    explanation: str
    summary_bullets: List[str]
    quiz_questions: List[Dict[str, Any]]
    flashcards: List[Dict[str, str]]
    study_plan: List[str]

# ----------------------------------------------------
# Daily Missions & Product-Level Upgrade Schemas
# ----------------------------------------------------
class DailyMissionOut(BaseModel):
    id: str
    subject: str
    topic: str
    title: str
    description: Optional[str]
    difficulty: str = "Medium"
    estimated_minutes: int = 30
    priority: str = "High"
    status: str = "Not Started"
    progress_pct: float = 0.0
    ai_why_reason: Optional[str]
    date_assigned: datetime
    completed_at: Optional[datetime] = None
    time_spent_seconds: int = 0

    class Config:
        from_attributes = True

class DailyMissionCreate(BaseModel):
    subject: str
    topic: str
    title: str
    description: Optional[str] = None
    difficulty: Optional[str] = "Medium"
    estimated_minutes: Optional[int] = 30
    priority: Optional[str] = "High"
    ai_why_reason: Optional[str] = None

class DailyMissionUpdateProgress(BaseModel):
    progress_pct: float
    time_spent_seconds: int

class TodayOverviewOut(BaseModel):
    user_name: str
    date_str: str
    greeting: str
    completion_pct: float
    planned_minutes: int
    completed_minutes: int
    remaining_minutes: int
    completed_count: int
    remaining_count: int
    streak_days: int
    missions: List[DailyMissionOut]

class TopicMasteryOut(BaseModel):
    id: str
    subject: str
    topic: str
    mastery_pct: float
    questions_attempted: int
    questions_solved: int
    accuracy_pct: float
    last_practiced_at: datetime
    difficulty_level: str
    is_weak: bool
    ai_recommendation: Optional[str]

    class Config:
        from_attributes = True

class SubjectProgressOut(BaseModel):
    subject: str
    overall_mastery_pct: float
    topics: List[TopicMasteryOut]

class PortfolioProjectCreate(BaseModel):
    name: str
    description: Optional[str] = None
    technologies: List[str] = []
    github_url: Optional[str] = None
    demo_url: Optional[str] = None
    skills_demonstrated: List[str] = []
    status: Optional[str] = "Completed"

class PortfolioProjectOut(BaseModel):
    id: str
    user_id: str
    name: str
    description: Optional[str]
    technologies_json: List[str] = []
    github_url: Optional[str]
    demo_url: Optional[str]
    skills_demonstrated_json: List[str] = []
    status: str = "Completed"
    created_at: datetime

    class Config:
        from_attributes = True

class SkillGapItem(BaseModel):
    skill_name: str
    category: str
    required_mastery_pct: float
    actual_mastery_pct: float
    status_indicator: str # "✓ Mastered", "⚠ Developing", "✕ Missing"

class CareerRoadmapStage(BaseModel):
    stage_number: int
    title: str # e.g. "Foundation", "Core Skills", "Projects", "Advanced", "Interview Prep"
    status: str # "Completed", "In Progress", "Upcoming"
    skills_covered: List[str]
    description: str

class CareerNextAction(BaseModel):
    action_title: str
    subject: str
    topic: str
    reason: str
    estimated_minutes: int
    linked_mission_id: Optional[str] = None

class CareerGPSDetailsOut(BaseModel):
    current_education: str
    target_career: str
    overall_progress_pct: float
    estimated_readiness_level: str
    skill_gaps: List[SkillGapItem]
    roadmap_stages: List[CareerRoadmapStage]
    next_best_action: CareerNextAction
    readiness_score_pct: float
    readiness_breakdown: Dict[str, float] # Technical, DSA, Projects, Interview
    projects: List[PortfolioProjectOut]


