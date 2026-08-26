from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import datetime, timezone
from typing import List, Optional

from app.database import get_db
from app.models import User, AcademicProfile, LearnerProfile, PortfolioProject, DailyMission, MasteryScore
from app.schemas import CareerGPSDetailsOut, SkillGapItem, CareerRoadmapStage, CareerNextAction, PortfolioProjectOut, PortfolioProjectCreate
from app.dependencies import get_current_user

router = APIRouter(prefix="/career-gps", tags=["Career GPS"])

@router.get("/details", response_model=CareerGPSDetailsOut)
def get_career_gps_details(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    acad = db.query(AcademicProfile).filter(AcademicProfile.user_id == current_user.id).first()
    profile = db.query(LearnerProfile).filter(LearnerProfile.user_id == current_user.id).first()
    projects = db.query(PortfolioProject).filter(PortfolioProject.user_id == current_user.id).order_by(PortfolioProject.created_at.desc()).all()

    current_edu = f"{acad.degree if acad else 'B.Tech'} - {acad.branch if acad else 'Computer Science'}"
    target_role = profile.target_role if profile and profile.target_role else "AI / ML Engineer"

    # Skill Gap Data
    skill_gaps = [
        SkillGapItem(
            skill_name="Python",
            category="Programming",
            required_mastery_pct=90.0,
            actual_mastery_pct=90.0,
            status_indicator="✓ Mastered"
        ),
        SkillGapItem(
            skill_name="SQL",
            category="Database",
            required_mastery_pct=85.0,
            actual_mastery_pct=80.0,
            status_indicator="✓ Mastered"
        ),
        SkillGapItem(
            skill_name="Machine Learning",
            category="AI Core",
            required_mastery_pct=80.0,
            actual_mastery_pct=60.0,
            status_indicator="⚠ Developing"
        ),
        SkillGapItem(
            skill_name="Deep Learning",
            category="Neural Networks",
            required_mastery_pct=75.0,
            actual_mastery_pct=40.0,
            status_indicator="⚠ Developing"
        ),
        SkillGapItem(
            skill_name="DSA",
            category="Computer Science",
            required_mastery_pct=80.0,
            actual_mastery_pct=70.0,
            status_indicator="⚠ Developing"
        ),
        SkillGapItem(
            skill_name="Cloud & MLOps",
            category="Infrastructure",
            required_mastery_pct=70.0,
            actual_mastery_pct=30.0,
            status_indicator="✕ Missing"
        )
    ]

    # Roadmap Stages
    stages = [
        CareerRoadmapStage(
            stage_number=1,
            title="Foundation",
            status="Completed",
            skills_covered=["Python Basics", "Linear Algebra", "SQL Foundations"],
            description="Core mathematical and programming building blocks."
        ),
        CareerRoadmapStage(
            stage_number=2,
            title="Core Skills",
            status="In Progress",
            skills_covered=["Pandas & NumPy", "Data Analysis", "Scikit-Learn"],
            description="Data manipulation, feature engineering, and baseline supervised ML."
        ),
        CareerRoadmapStage(
            stage_number=3,
            title="Projects",
            status="In Progress",
            skills_covered=["Computer Vision", "NLP Pipelines", "FastAPI Serving"],
            description="End-to-end portfolio projects deployed on cloud servers."
        ),
        CareerRoadmapStage(
            stage_number=4,
            title="Advanced Skills",
            status="Upcoming",
            skills_covered=["Deep Learning", "PyTorch", "Transformers", "LLM Tuning"],
            description="State-of-the-art neural architectures and generative AI."
        ),
        CareerRoadmapStage(
            stage_number=5,
            title="Interview Preparation",
            status="Upcoming",
            skills_covered=["DSA Mock Assessments", "System Design", "Behavioral"],
            description="Technical interviews, coding challenges, and mock assessments."
        )
    ]

    # Calculate formula readiness score
    # Technical Skills 40% + DSA 20% + Projects 20% + Assessments 20%
    tech_avg = sum(s.actual_mastery_pct for s in skill_gaps if s.skill_name in ["Python", "SQL", "Machine Learning", "Deep Learning"]) / 4.0
    dsa_pct = next((s.actual_mastery_pct for s in skill_gaps if s.skill_name == "DSA"), 70.0)
    project_score = min(100.0, len(projects) * 35.0) if projects else 30.0
    interview_score = 65.0

    readiness_pct = round((tech_avg * 0.40) + (dsa_pct * 0.20) + (project_score * 0.20) + (interview_score * 0.20), 1)

    readiness_level = "Advanced" if readiness_pct >= 85 else "Intermediate" if readiness_pct >= 60 else "Beginner"

    # Find active Daily Mission or create dynamic Next Action
    active_mission = db.query(DailyMission).filter(
        DailyMission.user_id == current_user.id,
        DailyMission.status.in_(["Not Started", "In Progress"])
    ).first()

    if active_mission:
        next_action = CareerNextAction(
            action_title=f"Complete {active_mission.subject} → {active_mission.topic}",
            subject=active_mission.subject,
            topic=active_mission.topic,
            reason=f"Target {target_role} role requires strong {active_mission.topic} skills, and your current mastery is developing.",
            estimated_minutes=active_mission.estimated_minutes,
            linked_mission_id=active_mission.id
        )
    else:
        next_action = CareerNextAction(
            action_title="Complete Python → NumPy Fundamentals",
            subject="Python",
            topic="NumPy",
            reason=f"Target {target_role} role requires strong numerical computing skills, and your current mastery is below recommended level.",
            estimated_minutes=45,
            linked_mission_id=None
        )

    project_outs = [
        PortfolioProjectOut(
            id=p.id,
            user_id=p.user_id,
            name=p.name,
            description=p.description,
            technologies_json=p.technologies_json or [],
            github_url=p.github_url,
            demo_url=p.demo_url,
            skills_demonstrated_json=p.skills_demonstrated_json or [],
            status=p.status or "Completed",
            created_at=p.created_at
        ) for p in projects
    ]

    return CareerGPSDetailsOut(
        current_education=current_edu,
        target_career=target_role,
        overall_progress_pct=readiness_pct,
        estimated_readiness_level=readiness_level,
        skill_gaps=skill_gaps,
        roadmap_stages=stages,
        next_best_action=next_action,
        readiness_score_pct=readiness_pct,
        readiness_breakdown={
            "Technical Skills": round(tech_avg, 1),
            "DSA": round(dsa_pct, 1),
            "Projects": round(project_score, 1),
            "Interview Readiness": round(interview_score, 1)
        },
        projects=project_outs
    )

@router.get("/projects", response_model=List[PortfolioProjectOut])
def get_user_projects(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    projects = db.query(PortfolioProject).filter(PortfolioProject.user_id == current_user.id).order_by(PortfolioProject.created_at.desc()).all()
    return [
        PortfolioProjectOut(
            id=p.id,
            user_id=p.user_id,
            name=p.name,
            description=p.description,
            technologies_json=p.technologies_json or [],
            github_url=p.github_url,
            demo_url=p.demo_url,
            skills_demonstrated_json=p.skills_demonstrated_json or [],
            status=p.status or "Completed",
            created_at=p.created_at
        ) for p in projects
    ]

@router.post("/projects", response_model=PortfolioProjectOut)
def create_user_project(
    payload: PortfolioProjectCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    p = PortfolioProject(
        user_id=current_user.id,
        name=payload.name,
        description=payload.description,
        technologies_json=payload.technologies,
        github_url=payload.github_url,
        demo_url=payload.demo_url,
        skills_demonstrated_json=payload.skills_demonstrated,
        status=payload.status or "Completed"
    )
    db.add(p)
    db.commit()
    db.refresh(p)
    return PortfolioProjectOut(
        id=p.id,
        user_id=p.user_id,
        name=p.name,
        description=p.description,
        technologies_json=p.technologies_json or [],
        github_url=p.github_url,
        demo_url=p.demo_url,
        skills_demonstrated_json=p.skills_demonstrated_json or [],
        status=p.status or "Completed",
        created_at=p.created_at
    )

@router.delete("/projects/{project_id}")
def delete_user_project(
    project_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    p = db.query(PortfolioProject).filter(
        PortfolioProject.id == project_id,
        PortfolioProject.user_id == current_user.id
    ).first()
    if not p:
        raise HTTPException(status_code=404, detail="Project not found")

    db.delete(p)
    db.commit()
    return {"status": "success", "message": "Project deleted successfully"}
