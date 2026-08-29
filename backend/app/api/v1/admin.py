from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.api.deps import get_current_admin
from app.models.models import User, Department, IssueCategory
from app.schemas.schemas import (
    DepartmentResponse, DepartmentCreate, IssueCategoryResponse, IssueCategoryCreate, UserResponse
)

router = APIRouter()

# --- Departments ---
@router.get("/departments", response_model=List[DepartmentResponse])
def get_departments(db: Session = Depends(get_db)):
    return db.query(Department).all()

@router.post("/departments", response_model=DepartmentResponse)
def create_department(
    dept_in: DepartmentCreate,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    existing = db.query(Department).filter(Department.code == dept_in.code).first()
    if existing:
        raise HTTPException(status_code=400, detail="Department with this code already exists")

    dept = Department(
        name=dept_in.name,
        code=dept_in.code,
        contact_email=dept_in.contact_email,
        phone=dept_in.phone,
        description=dept_in.description
    )
    db.add(dept)
    db.commit()
    db.refresh(dept)
    return dept

# --- Categories ---
@router.get("/categories", response_model=List[IssueCategoryResponse])
def get_categories(db: Session = Depends(get_db)):
    return db.query(IssueCategory).all()

@router.post("/categories", response_model=IssueCategoryResponse)
def create_category(
    cat_in: IssueCategoryCreate,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    existing = db.query(IssueCategory).filter(IssueCategory.code == cat_in.code).first()
    if existing:
        raise HTTPException(status_code=400, detail="Category with this code already exists")

    cat = IssueCategory(
        name=cat_in.name,
        code=cat_in.code,
        description=cat_in.description,
        default_department_id=cat_in.default_department_id,
        default_severity=cat_in.default_severity.value,
        icon=cat_in.icon
    )
    db.add(cat)
    db.commit()
    db.refresh(cat)
    return cat

# --- Users ---
@router.get("/users", response_model=List[UserResponse])
def get_users(
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    return db.query(User).all()
