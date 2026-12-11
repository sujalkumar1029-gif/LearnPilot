from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models import Resource
from app.schemas import ResourceOut

router = APIRouter(prefix="/resources", tags=["Resources"])

@router.get("/", response_model=List[ResourceOut])
def get_all_resources(db: Session = Depends(get_db)):
    resources = db.query(Resource).all()
    return resources
