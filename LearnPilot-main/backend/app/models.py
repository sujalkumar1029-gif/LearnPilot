import uuid
from datetime import datetime, timezone
from sqlalchemy import (
    Column, String, Integer, Float, Boolean, Text, ForeignKey, 
    DateTime, Enum, JSON, UniqueConstraint, Index
)
from sqlalchemy.orm import relationship
from app.database import Base

def generate_uuid():
    return str(uuid.uuid4())

def utc_now():
    return datetime.now(timezone.utc)

def generate_student_id():
    import random, string
    suffix = ''.join(random.choices(string.ascii_uppercase + string.digits, k=6))
    return f"PILOT-{suffix}"

# 1. Users
class User(Base):
    __tablename__ = "users"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    email = Column(String(255), unique=True, nullable=False, index=True)
    username = Column(String(100), nullable=True)
    student_id = Column(String(50), unique=True, nullable=False, default=generate_student_id)
    hashed_password = Column(String(255), nullable=False)
    full_name = Column(String(255), nullable=False)
    role = Column(String(50), default="learner")
    account_type = Column(String(50), default="Student")
    account_status = Column(String(50), default="Active")
    is_active = Column(Boolean, default=True)
    xp = Column(Integer, default=0)
    streak = Column(Integer, default=0)
    last_active_date = Column(DateTime, default=utc_now)
    level = Column(Integer, default=1)
    onboarding_completed = Column(Boolean, default=False)
    created_at = Column(DateTime, default=utc_now)
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now)

    # Relationships
    profile = relationship("LearnerProfile", back_populates="user", uselist=False, cascade="all, delete-orphan")
    academic_profile = relationship("AcademicProfile", back_populates="user", uselist=False, cascade="all, delete-orphan")
    ai_preferences = relationship("AIPreferences", back_populates="user", uselist=False, cascade="all, delete-orphan")
    settings = relationship("UserSettings", back_populates="user", uselist=False, cascade="all, delete-orphan")
    session_history = relationship("UserSessionHistory", back_populates="user", cascade="all, delete-orphan")
    goals = relationship("Goal", back_populates="user", cascade="all, delete-orphan")
    mastery_scores = relationship("MasteryScore", back_populates="user", cascade="all, delete-orphan")
    assessment_attempts = relationship("AssessmentAttempt", back_populates="user", cascade="all, delete-orphan")
    learning_paths = relationship("LearningPath", back_populates="user", cascade="all, delete-orphan")
    progress_records = relationship("Progress", back_populates="user", cascade="all, delete-orphan")
    recommendations = relationship("Recommendation", back_populates="user", cascade="all, delete-orphan")
    user_projects = relationship("UserProject", back_populates="user", cascade="all, delete-orphan")
    feedback_entries = relationship("Feedback", back_populates="user", cascade="all, delete-orphan")
    sessions = relationship("LearningSession", back_populates="user", cascade="all, delete-orphan")
    retention_records = relationship("RetentionRecord", back_populates="user", cascade="all, delete-orphan")
    notifications = relationship("Notification", back_populates="user", cascade="all, delete-orphan")
    xp_transactions = relationship("XPTransaction", back_populates="user", cascade="all, delete-orphan")
    game_attempts = relationship("GameAttempt", back_populates="user", cascade="all, delete-orphan")
    daily_missions = relationship("DailyMission", back_populates="user", cascade="all, delete-orphan")
    topic_mastery_records = relationship("TopicMastery", back_populates="user", cascade="all, delete-orphan")
    portfolio_projects = relationship("PortfolioProject", back_populates="user", cascade="all, delete-orphan")

# 2. Learner Profiles
class LearnerProfile(Base):
    __tablename__ = "learner_profiles"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, unique=True)
    target_role = Column(String(255), nullable=True, default="AI/ML Engineer")
    destination = Column(String(255), nullable=True)
    current_level = Column(String(100), nullable=True, default="Beginner")
    deadline = Column(String(100), nullable=True, default="6 months")
    weekly_hours = Column(Float, default=10.0)
    daily_learning_minutes = Column(Integer, default=30)
    daily_study_target_hours = Column(Float, default=3.0)
    preferred_learning_style = Column(String(100), default="Interactive & Practical")
    preferred_explanation_style = Column(String(100), default="Example-based")
    preferred_language = Column(String(50), default="English")
    primary_skills_json = Column(JSON, default=list)
    current_subjects_json = Column(JSON, default=list)
    learning_goals_json = Column(JSON, default=list)
    current_skills_json = Column(JSON, default=list) # List of skill names/IDs known
    weak_skills_json = Column(JSON, default=list)    # List of weak skill names/IDs
    learning_preferences_json = Column(JSON, default=dict)
    learning_style_json = Column(JSON, default=list)
    confidence_level = Column(Float, default=0.7)
    tasks_completed_count = Column(Integer, default=0)
    problems_solved_count = Column(Integer, default=0)
    courses_completed_count = Column(Integer, default=0)
    onboarding_completed = Column(Boolean, default=False)
    created_at = Column(DateTime, default=utc_now)
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now)

    user = relationship("User", back_populates="profile")

# 2b. Academic Profile
class AcademicProfile(Base):
    __tablename__ = "academic_profiles"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, unique=True)
    degree = Column(String(255), nullable=True, default="B.Tech")
    college = Column(String(255), nullable=True, default="Computer Science Institute")
    branch = Column(String(255), nullable=True, default="Computer Science & Engineering")
    current_year = Column(String(50), nullable=True, default="3rd Year")
    current_semester = Column(String(50), nullable=True, default="6th Semester")
    cgpa = Column(Float, nullable=True, default=8.5)
    target_cgpa = Column(Float, nullable=True, default=9.0)
    graduation_year = Column(String(50), nullable=True, default="2027")
    academic_goals_json = Column(JSON, default=list)
    target_examinations_json = Column(JSON, default=list)
    created_at = Column(DateTime, default=utc_now)
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now)

    user = relationship("User", back_populates="academic_profile")

# 2c. AI Preferences
class AIPreferences(Base):
    __tablename__ = "ai_preferences"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, unique=True)
    learning_pace = Column(String(50), default="Normal") # Slow, Normal, Fast
    difficulty = Column(String(50), default="Intermediate") # Beginner, Intermediate, Advanced, Challenging
    explanation_style = Column(String(50), default="Example-based") # Short, Detailed, Technical, Example-based
    language = Column(String(50), default="English") # English, Hindi, Hinglish
    personalized_recommendations = Column(Boolean, default=True)
    weak_topic_detection = Column(Boolean, default=True)
    daily_planning = Column(Boolean, default=True)
    ai_study_assistant = Column(Boolean, default=True)
    exam_mode = Column(Boolean, default=False)
    career_recommendations = Column(Boolean, default=True)
    created_at = Column(DateTime, default=utc_now)
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now)

    user = relationship("User", back_populates="ai_preferences")

# 2d. User Settings
class UserSettings(Base):
    __tablename__ = "user_settings"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, unique=True)
    appearance_theme = Column(String(20), default="dark") # dark, light, system
    email_notifications = Column(Boolean, default=True)
    created_at = Column(DateTime, default=utc_now)
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now)

    user = relationship("User", back_populates="settings")

# 2e. User Session History
class UserSessionHistory(Base):
    __tablename__ = "user_session_history"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    device_info = Column(String(255), default="Web Browser (Chrome/Edge)")
    ip_address = Column(String(50), default="127.0.0.1")
    location = Column(String(100), default="Local Client")
    is_active = Column(Boolean, default=True)
    login_time = Column(DateTime, default=utc_now)
    last_seen = Column(DateTime, default=utc_now, onupdate=utc_now)

    user = relationship("User", back_populates="session_history")

# 3. Goals
class Goal(Base):
    __tablename__ = "goals"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    target_date = Column(DateTime, nullable=True)
    target_readiness = Column(Float, default=0.85)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=utc_now)

    user = relationship("User", back_populates="goals")

# 4. Skills
class Skill(Base):
    __tablename__ = "skills"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    name = Column(String(255), unique=True, nullable=False, index=True)
    category = Column(String(100), nullable=False) # e.g. Math, Programming, ML, MLOps
    description = Column(Text, nullable=True)
    required_mastery = Column(Float, default=0.80)
    difficulty_level = Column(String(50), default="Intermediate") # Beginner, Intermediate, Advanced
    estimated_hours = Column(Float, default=15.0)
    assessment_topics_json = Column(JSON, default=list)
    created_at = Column(DateTime, default=utc_now)

    # Self-referencing prerequisites relationships handled via SkillPrerequisite
    prerequisites = relationship("SkillPrerequisite", foreign_keys="SkillPrerequisite.child_skill_id", back_populates="child_skill")
    downstream = relationship("SkillPrerequisite", foreign_keys="SkillPrerequisite.parent_skill_id", back_populates="parent_skill")
    mastery_scores = relationship("MasteryScore", back_populates="skill")
    assessments = relationship("Assessment", back_populates="skill")
    resource_links = relationship("ResourceSkill", back_populates="skill")

# 5. Skill Prerequisites (Edge table for NetworkX Graph)
class SkillPrerequisite(Base):
    __tablename__ = "skill_prerequisites"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    parent_skill_id = Column(String(36), ForeignKey("skills.id", ondelete="CASCADE"), nullable=False)
    child_skill_id = Column(String(36), ForeignKey("skills.id", ondelete="CASCADE"), nullable=False)
    dependency_type = Column(String(50), default="required") # required, recommended, optional
    strength = Column(Float, default=1.0) # Prerequisite impact factor

    __table_args__ = (UniqueConstraint('parent_skill_id', 'child_skill_id', name='_parent_child_uc'),)

    parent_skill = relationship("Skill", foreign_keys=[parent_skill_id], back_populates="downstream")
    child_skill = relationship("Skill", foreign_keys=[child_skill_id], back_populates="prerequisites")

# 6. Resources
class Resource(Base):
    __tablename__ = "resources"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    title = Column(String(255), nullable=False)
    url = Column(Text, nullable=False)
    type = Column(String(50), default="Video") # Video, Course, Documentation, Book, Article, Exercise, Project
    difficulty = Column(String(50), default="Intermediate")
    estimated_minutes = Column(Integer, default=60)
    rating = Column(Float, default=4.5)
    provider = Column(String(100), default="Open Source")
    created_at = Column(DateTime, default=utc_now)

    skills = relationship("ResourceSkill", back_populates="resource")
    recommendations = relationship("Recommendation", back_populates="resource")

# 7. Resource Skills
class ResourceSkill(Base):
    __tablename__ = "resource_skills"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    resource_id = Column(String(36), ForeignKey("resources.id", ondelete="CASCADE"), nullable=False)
    skill_id = Column(String(36), ForeignKey("skills.id", ondelete="CASCADE"), nullable=False)
    relevance_score = Column(Float, default=1.0)

    resource = relationship("Resource", back_populates="skills")
    skill = relationship("Skill", back_populates="resource_links")

# 8. Assessments
class Assessment(Base):
    __tablename__ = "assessments"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    skill_id = Column(String(36), ForeignKey("skills.id", ondelete="CASCADE"), nullable=False)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    passing_score = Column(Float, default=0.70)
    time_limit_minutes = Column(Integer, default=20)
    created_at = Column(DateTime, default=utc_now)

    skill = relationship("Skill", back_populates="assessments")
    questions = relationship("Question", back_populates="assessment", cascade="all, delete-orphan")
    attempts = relationship("AssessmentAttempt", back_populates="assessment")

# 9. Questions
class Question(Base):
    __tablename__ = "questions"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    assessment_id = Column(String(36), ForeignKey("assessments.id", ondelete="CASCADE"), nullable=False)
    question_text = Column(Text, nullable=False)
    question_type = Column(String(50), default="MCQ") # MCQ, Conceptual, Coding
    options_json = Column(JSON, nullable=True) # List of strings for MCQs
    correct_answer = Column(Text, nullable=False)
    explanation = Column(Text, nullable=True)
    difficulty = Column(String(50), default="Medium") # Easy, Medium, Hard
    conceptual_concept = Column(String(255), nullable=True) # e.g. "Confusion Matrix"

    assessment = relationship("Assessment", back_populates="questions")
    answers = relationship("Answer", back_populates="question")

# 10. Assessment Attempts
class AssessmentAttempt(Base):
    __tablename__ = "assessment_attempts"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    assessment_id = Column(String(36), ForeignKey("assessments.id", ondelete="CASCADE"), nullable=False)
    perceived_confidence = Column(Float, nullable=False) # User's confidence prior to test e.g. 0.90
    actual_score = Column(Float, nullable=False)        # Test result score e.g. 0.54
    confidence_gap = Column(Float, nullable=False)      # perceived_confidence - actual_score
    passed = Column(Boolean, default=False)
    time_taken_seconds = Column(Integer, default=300)
    created_at = Column(DateTime, default=utc_now)

    user = relationship("User", back_populates="assessment_attempts")
    assessment = relationship("Assessment", back_populates="attempts")
    answers = relationship("Answer", back_populates="attempt", cascade="all, delete-orphan")

# 11. Answers
class Answer(Base):
    __tablename__ = "answers"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    attempt_id = Column(String(36), ForeignKey("assessment_attempts.id", ondelete="CASCADE"), nullable=False)
    question_id = Column(String(36), ForeignKey("questions.id", ondelete="CASCADE"), nullable=False)
    user_answer = Column(Text, nullable=False)
    is_correct = Column(Boolean, nullable=False)

    attempt = relationship("AssessmentAttempt", back_populates="answers")
    question = relationship("Question", back_populates="answers")

# 12. Mastery Scores (Bayesian Knowledge Tracing Engine State)
class MasteryScore(Base):
    __tablename__ = "mastery_scores"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    skill_id = Column(String(36), ForeignKey("skills.id", ondelete="CASCADE"), nullable=False)
    p_knowledge = Column(Float, default=0.10) # P(L)
    p_transit = Column(Float, default=0.20)   # P(T)
    p_guess = Column(Float, default=0.25)     # P(G)
    p_slip = Column(Float, default=0.10)      # P(S)
    mastery_level = Column(Float, default=0.10) # Current calculated mastery %
    status = Column(String(50), default="Available") # Completed, In Progress, Needs Revision, Locked, Available
    last_updated = Column(DateTime, default=utc_now, onupdate=utc_now)

    __table_args__ = (UniqueConstraint('user_id', 'skill_id', name='_user_skill_mastery_uc'),)

    user = relationship("User", back_populates="mastery_scores")
    skill = relationship("Skill", back_populates="mastery_scores")

# 13. Learning Paths (Roadmap GPS)
class LearningPath(Base):
    __tablename__ = "learning_paths"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    goal_name = Column(String(255), nullable=False)
    total_hours_estimated = Column(Float, default=100.0)
    target_completion_weeks = Column(Integer, default=12)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=utc_now)
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now)

    user = relationship("User", back_populates="learning_paths")
    nodes = relationship("LearningPathNode", back_populates="learning_path", cascade="all, delete-orphan")

# 14. Learning Path Nodes
class LearningPathNode(Base):
    __tablename__ = "learning_path_nodes"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    path_id = Column(String(36), ForeignKey("learning_paths.id", ondelete="CASCADE"), nullable=False)
    skill_id = Column(String(36), ForeignKey("skills.id", ondelete="CASCADE"), nullable=False)
    step_order = Column(Integer, nullable=False)
    status = Column(String(50), default="Available") # Completed, In Progress, Locked, Available, Needs Revision
    estimated_hours = Column(Float, default=10.0)
    weekly_milestone = Column(Integer, default=1)
    is_rerouted = Column(Boolean, default=False)
    reroute_reason = Column(Text, nullable=True)

    learning_path = relationship("LearningPath", back_populates="nodes")
    skill = relationship("Skill")

# 15. Progress
class Progress(Base):
    __tablename__ = "progress"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    skill_id = Column(String(36), ForeignKey("skills.id", ondelete="CASCADE"), nullable=False)
    completed_hours = Column(Float, default=0.0)
    percentage_completed = Column(Float, default=0.0)
    last_accessed = Column(DateTime, default=utc_now)

    user = relationship("User", back_populates="progress_records")
    skill = relationship("Skill")

# 16. Recommendations
class Recommendation(Base):
    __tablename__ = "recommendations"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    resource_id = Column(String(36), ForeignKey("resources.id", ondelete="CASCADE"), nullable=False)
    recommendation_score = Column(Float, nullable=False) # 6-factor calculated score
    why_reason = Column(Text, nullable=False)
    why_not_reason = Column(Text, nullable=True)
    skill_covered = Column(String(255), nullable=False)
    is_completed = Column(Boolean, default=False)
    created_at = Column(DateTime, default=utc_now)

    user = relationship("User", back_populates="recommendations")
    resource = relationship("Resource", back_populates="recommendations")

# 17. Projects
class Project(Base):
    __tablename__ = "projects"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)
    difficulty = Column(String(50), default="Intermediate")
    required_skills_json = Column(JSON, default=list) # Skills targeted e.g. ["Pandas", "FastAPI", "Docker"]
    estimated_hours = Column(Float, default=20.0)
    created_at = Column(DateTime, default=utc_now)

    user_projects = relationship("UserProject", back_populates="project")

# 18. User Projects
class UserProject(Base):
    __tablename__ = "user_projects"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    project_id = Column(String(36), ForeignKey("projects.id", ondelete="CASCADE"), nullable=False)
    status = Column(String(50), default="In Progress") # Planned, In Progress, Completed
    repo_url = Column(Text, nullable=True)
    completed_at = Column(DateTime, nullable=True)

    user = relationship("User", back_populates="user_projects")
    project = relationship("Project", back_populates="user_projects")

# 19. Feedback
class Feedback(Base):
    __tablename__ = "feedback"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    category = Column(String(100), default="Recommendation")
    rating = Column(Integer, default=5)
    comments = Column(Text, nullable=True)
    created_at = Column(DateTime, default=utc_now)

    user = relationship("User", back_populates="feedback_entries")

# 20. Learning Sessions
class LearningSession(Base):
    __tablename__ = "learning_sessions"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    duration_minutes = Column(Integer, default=45)
    activity_type = Column(String(50), default="Learning") # Learning, Assessment, Project, Revision
    session_date = Column(DateTime, default=utc_now)

    user = relationship("User", back_populates="sessions")

# 21. Retention Records (Forgetting curve & Learning debt)
class RetentionRecord(Base):
    __tablename__ = "retention_records"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    skill_id = Column(String(36), ForeignKey("skills.id", ondelete="CASCADE"), nullable=False)
    last_practice_date = Column(DateTime, default=utc_now)
    estimated_retention = Column(Float, default=0.90) # Model estimate score 0.0 - 1.0
    needs_revision = Column(Boolean, default=False)

    user = relationship("User", back_populates="retention_records")
    skill = relationship("Skill")

# 22. Notifications
class Notification(Base):
    __tablename__ = "notifications"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    title = Column(String(255), nullable=False)
    message = Column(Text, nullable=False)
    type = Column(String(50), default="info") # info, warning, reroute, alert
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime, default=utc_now)

    user = relationship("User", back_populates="notifications")

# 23. Mistake Records (Mistake Notebook)
class MistakeRecord(Base):
    __tablename__ = "mistake_records"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    topic = Column(String(255), nullable=False)
    question_text = Column(Text, nullable=False)
    user_answer = Column(Text, nullable=False)
    correct_answer = Column(Text, nullable=False)
    error_type = Column(String(100), default="Concept Flaw") # Boundary Condition, Concept Flaw, Syntax Error, Calculation Error
    explanation = Column(Text, nullable=True)
    created_at = Column(DateTime, default=utc_now)

    user = relationship("User")

# 24. XP Transactions
class XPTransaction(Base):
    __tablename__ = "xp_transactions"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    amount = Column(Integer, nullable=False)
    reason = Column(String(255), nullable=False)
    created_at = Column(DateTime, default=utc_now)

    user = relationship("User", back_populates="xp_transactions")

# 25. Game Attempts
class GameAttempt(Base):
    __tablename__ = "game_attempts"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    game_type = Column(String(100), nullable=False)
    score = Column(Integer, default=0)
    xp_earned = Column(Integer, default=0)
    accuracy_pct = Column(Float, default=100.0)
    created_at = Column(DateTime, default=utc_now)

    user = relationship("User", back_populates="game_attempts")

# 26. Daily Missions
class DailyMission(Base):
    __tablename__ = "daily_missions"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    subject = Column(String(100), nullable=False) # e.g. DSA, Machine Learning, Java
    topic = Column(String(100), nullable=False)   # e.g. Strings, Pandas, OOP
    title = Column(String(255), nullable=False)   # e.g. Reverse String
    description = Column(Text, nullable=True)
    difficulty = Column(String(50), default="Medium") # Easy, Medium, Hard
    estimated_minutes = Column(Integer, default=30)
    priority = Column(String(50), default="High")     # High, Medium, Low
    status = Column(String(50), default="Not Started") # Not Started, In Progress, Completed, Skipped, Overdue
    progress_pct = Column(Float, default=0.0)
    ai_why_reason = Column(Text, nullable=True)
    date_assigned = Column(DateTime, default=utc_now)
    completed_at = Column(DateTime, nullable=True)
    time_spent_seconds = Column(Integer, default=0)
    created_at = Column(DateTime, default=utc_now)
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now)

    user = relationship("User", back_populates="daily_missions")

# 27. Topic Mastery
class TopicMastery(Base):
    __tablename__ = "topic_mastery"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    subject = Column(String(100), nullable=False)
    topic = Column(String(100), nullable=False)
    mastery_pct = Column(Float, default=0.0)
    questions_attempted = Column(Integer, default=0)
    questions_solved = Column(Integer, default=0)
    accuracy_pct = Column(Float, default=0.0)
    last_practiced_at = Column(DateTime, default=utc_now)
    difficulty_level = Column(String(50), default="Medium")
    is_weak = Column(Boolean, default=False)
    ai_recommendation = Column(Text, nullable=True)
    created_at = Column(DateTime, default=utc_now)
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now)

    user = relationship("User", back_populates="topic_mastery_records")

# 28. Portfolio Projects
class PortfolioProject(Base):
    __tablename__ = "portfolio_projects"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    name = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    technologies_json = Column(JSON, default=list) # e.g. ["Python", "YOLO", "Flask"]
    github_url = Column(Text, nullable=True)
    demo_url = Column(Text, nullable=True)
    skills_demonstrated_json = Column(JSON, default=list)
    status = Column(String(50), default="Completed") # Completed, In Progress, Planned
    created_at = Column(DateTime, default=utc_now)
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now)

    user = relationship("User", back_populates="portfolio_projects")



