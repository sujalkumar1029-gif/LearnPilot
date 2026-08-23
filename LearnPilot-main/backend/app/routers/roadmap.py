from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models import User, LearningPath, LearningPathNode, Skill, MasteryScore, LearnerProfile
from app.schemas import LearningPathOut, LearningPathNodeOut
from app.dependencies import get_current_user

router = APIRouter(prefix="/roadmap", tags=["Roadmap GPS"])

@router.get("/current", response_model=LearningPathOut)
def get_current_roadmap(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    path = db.query(LearningPath).filter(
        LearningPath.user_id == current_user.id,
        LearningPath.is_active == True
    ).first()

DESTINATION_TRACKS = {
    "AI / ML Engineer": ["Python", "NumPy/Pandas", "Probability", "Statistics", "Machine Learning", "ML Evaluation", "Deep Learning", "Deployment"],
    "Software Engineer": ["Python", "Data Structures", "Algorithms", "Object-Oriented Programming", "SQL", "Git", "Docker", "System Architecture"],
    "Data Scientist": ["Python", "NumPy/Pandas", "Probability", "Statistics", "Data Visualization", "Machine Learning", "SQL", "Predictive Modeling"],
    "Web Developer": ["HTML & CSS", "JavaScript", "React", "Node.js / FastAPI", "SQL", "REST APIs", "Docker", "Web Security"],
    "Cybersecurity": ["Linux", "Networking Protocols", "Web Security", "Cryptography", "Penetration Testing", "Cloud Security"],
    "Cloud Engineer": ["Linux", "Networking Protocols", "Docker", "Kubernetes", "Infrastructure as Code", "CI/CD Pipelines", "Cloud Monitoring"],
    "GATE / Competitive Exam": ["Python", "Data Structures", "Algorithms", "Discrete Mathematics", "Operating Systems", "SQL"],
    "College / Academic Success": ["Python", "Data Structures", "Algorithms", "SQL", "Git", "Object-Oriented Programming"]
}

@router.get("/current", response_model=LearningPathOut)
def get_current_roadmap(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    path = db.query(LearningPath).filter(
        LearningPath.user_id == current_user.id,
        LearningPath.is_active == True
    ).first()

    if not path:
        profile = db.query(LearnerProfile).filter(LearnerProfile.user_id == current_user.id).first()
        goal_name = profile.destination or profile.target_role or "AI / ML Engineer"

        # Determine target track names
        track = DESTINATION_TRACKS.get(goal_name)
        if not track:
            # Match by case-insensitive contains or default to AI/ML track
            matched_key = next((k for k in DESTINATION_TRACKS if k.lower() in goal_name.lower()), "AI / ML Engineer")
            track = DESTINATION_TRACKS[matched_key]

        path = LearningPath(
            user_id=current_user.id,
            goal_name=goal_name,
            total_hours_estimated=len(track) * 15.0,
            target_completion_weeks=max(8, len(track) * 2),
            is_active=True
        )
        db.add(path)
        db.flush()

        user_known_skills = set(profile.current_skills_json) if profile and profile.current_skills_json else set()
        mastery_list = db.query(MasteryScore).filter(MasteryScore.user_id == current_user.id).all()
        mastery_map = {m.skill.name: m.status for m in mastery_list if m.skill}

        for idx, s_name in enumerate(track, 1):
            skill = db.query(Skill).filter(Skill.name.ilike(f"%{s_name}%")).first()
            if not skill:
                # Create skill entry if absent in taxonomy
                skill = Skill(
                    name=s_name,
                    category="Core",
                    description=f"Essential skill for {goal_name}",
                    difficulty_level="Intermediate",
                    estimated_hours=15.0
                )
                db.add(skill)
                db.flush()

            # Determine initial status
            status = mastery_map.get(skill.name)
            if not status:
                if s_name in user_known_skills:
                    status = "Completed"
                elif idx == 1:
                    status = "Available"
                else:
                    status = "Locked"

            node = LearningPathNode(
                path_id=path.id,
                skill_id=skill.id,
                step_order=idx,
                status=status,
                estimated_hours=skill.estimated_hours,
                weekly_milestone=(idx + 1) // 2
            )
            db.add(node)

        db.commit()
        db.refresh(path)

    nodes_out = []
    for node in sorted(path.nodes, key=lambda n: n.step_order):
        nodes_out.append(LearningPathNodeOut(
            id=node.id,
            skill_id=node.skill_id,
            skill_name=node.skill.name if node.skill else "Skill",
            step_order=node.step_order,
            status=node.status,
            estimated_hours=node.estimated_hours,
            weekly_milestone=node.weekly_milestone,
            is_rerouted=node.is_rerouted,
            reroute_reason=node.reroute_reason
        ))

    return LearningPathOut(
        id=path.id,
        goal_name=path.goal_name,
        total_hours_estimated=path.total_hours_estimated,
        target_completion_weeks=path.target_completion_weeks,
        nodes=nodes_out
    )
