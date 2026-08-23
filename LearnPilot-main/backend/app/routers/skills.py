from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models import User, Skill, SkillPrerequisite, MasteryScore
from app.schemas import SkillOut, SkillGraphOut, SkillGraphNode, SkillGraphEdge
from app.dependencies import get_current_user

router = APIRouter(prefix="/skills", tags=["Skills"])

@router.get("/", response_model=List[SkillOut])
def get_all_skills(db: Session = Depends(get_db)):
    skills = db.query(Skill).all()
    return skills

@router.get("/graph", response_model=SkillGraphOut)
def get_skill_graph(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    skills = db.query(Skill).all()
    prereqs = db.query(SkillPrerequisite).all()
    
    user_mastery_list = db.query(MasteryScore).filter(MasteryScore.user_id == current_user.id).all()
    mastery_map = {m.skill_id: (m.mastery_level, m.status) for m in user_mastery_list}

    nodes = []
    for s in skills:
        mastery_val, status_val = mastery_map.get(s.id, (0.10, "Available"))
        nodes.append(SkillGraphNode(
            id=s.id,
            name=s.name,
            category=s.category,
            difficulty=s.difficulty_level,
            mastery=round(mastery_val, 2),
            status=status_val,
            required_mastery=s.required_mastery
        ))

    edges = []
    for p in prereqs:
        edges.append(SkillGraphEdge(
            source=p.parent_skill_id,
            target=p.child_skill_id
        ))

    return SkillGraphOut(nodes=nodes, edges=edges)

@router.get("/{skill_id}", response_model=SkillOut)
def get_skill_by_id(skill_id: str, db: Session = Depends(get_db)):
    skill = db.query(Skill).filter(Skill.id == skill_id).first()
    if not skill:
        raise HTTPException(status_code=404, detail="Skill not found")
    return skill
