import random
from typing import List, Optional
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.api.deps import get_current_user
from app.models.models import User, Report, Incident, IssueCategory, Department, ReportImage, StatusHistory, Notification, AIAnalysis
from app.schemas.schemas import (
    ReportCreate, ReportResponse, DuplicateCheckRequest, DuplicateCheckResponse, DuplicateCandidate
)
from app.core.status import IssueStatus, SeverityLevel, PriorityLevel, UserRole
from app.core.engines import (
    SeverityEngine, PriorityEngine, RoutingEngine, calculate_haversine_distance_meters
)

router = APIRouter()

@router.post("/check-duplicates", response_model=DuplicateCheckResponse)
def check_duplicates(
    req: DuplicateCheckRequest,
    db: Session = Depends(get_db)
):
    # Find active incidents of same or similar category within 250 meters
    active_incidents = (
        db.query(Incident)
        .join(IssueCategory)
        .filter(Incident.status.notin_([IssueStatus.CLOSED.value, IssueStatus.REJECTED.value]))
        .all()
    )

    req_cat_norm = req.category_code.lower().replace(" ", "_").replace("-", "_")
    duplicates: List[DuplicateCandidate] = []

    for inc in active_incidents:
        inc_cat_norm = inc.category.code.lower().replace(" ", "_").replace("-", "_")
        dist = calculate_haversine_distance_meters(req.lat, req.lng, inc.canonical_lat, inc.canonical_lng)
        
        # Consider duplicate if within 200m
        if dist <= 200.0:
            cat_match = 1.0 if req_cat_norm == inc_cat_norm else 0.5
            dist_score = max(0.0, 1.0 - (dist / 200.0))
            
            # Combined score: 60% distance + 40% category
            sim_score = round(0.60 * dist_score + 0.40 * cat_match, 2)
            
            if sim_score >= 0.40:
                thumb = None
                if inc.images:
                    thumb = inc.images[0].image_url
                elif inc.reports and inc.reports[0].images:
                    thumb = inc.reports[0].images[0].image_url

                duplicates.append(
                    DuplicateCandidate(
                        incident_id=inc.id,
                        incident_number=inc.incident_number,
                        title=inc.title,
                        category_name=inc.category.name,
                        status=IssueStatus(inc.status),
                        distance_meters=round(dist, 1),
                        similarity_score=sim_score,
                        image_url=thumb,
                        address=inc.address,
                        report_count=inc.report_count,
                        created_at=inc.created_at
                    )
                )

    duplicates.sort(key=lambda x: x.similarity_score, reverse=True)
    has_dupes = len(duplicates) > 0
    msg = (
        f"{len(duplicates)} possible duplicate report(s) found within 200 meters."
        if has_dupes
        else "No nearby duplicates detected. Safe to submit as a new incident."
    )

    return DuplicateCheckResponse(
        possible_duplicates_found=has_dupes,
        matched_count=len(duplicates),
        duplicates=duplicates,
        message=msg
    )

@router.post("", response_model=ReportResponse)
def create_report(
    report_in: ReportCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    category = db.query(IssueCategory).filter(IssueCategory.id == report_in.category_id).first()
    if not category:
        # Try finding by code
        category = db.query(IssueCategory).filter(IssueCategory.code == report_in.category_id).first()
        if not category:
            raise HTTPException(status_code=404, detail="Issue category not found")

    report_num = f"REP-{datetime.now().strftime('%y%m%d')}-{random.randint(1000, 9999)}"
    
    incident = None
    is_dupe = False
    
    # 1. Check if joining an existing incident
    if report_in.join_incident_id:
        incident = db.query(Incident).filter(Incident.id == report_in.join_incident_id).first()
        if incident:
            is_dupe = True
            incident.report_count += 1
            incident.upvote_count += 1
            # Re-evaluate priority score with new report count
            p_res = PriorityEngine.calculate_priority(
                severity_score=incident.severity_score,
                created_at=incident.created_at,
                report_count=incident.report_count,
                upvote_count=incident.upvote_count
            )
            incident.priority_score = p_res["priority_score"]
            incident.priority_level = p_res["priority_level"].value

    # 2. If not joining existing, create a new canonical Incident
    if not incident:
        inc_num = f"INC-{datetime.now().strftime('%y%m%d')}-{random.randint(1000, 9999)}"
        
        # Calculate severity and priority
        sev_res = SeverityEngine.calculate_severity(
            category_code=category.code,
            ai_confidence=0.92,
            damage_size="large",
            is_high_traffic_area=True,
            report_count=1
        )
        
        pri_res = PriorityEngine.calculate_priority(
            severity_score=sev_res["severity_score"],
            created_at=datetime.now(timezone.utc),
            report_count=1
        )
        
        # Route to default department
        dept_rec = RoutingEngine.recommend_department(category.code)
        dept = db.query(Department).filter(Department.code == dept_rec["code"]).first()
        dept_id = dept.id if dept else category.default_department_id

        incident = Incident(
            incident_number=inc_num,
            category_id=category.id,
            title=report_in.title or f"{category.name} at {report_in.locality or report_in.address[:30]}",
            description=report_in.description,
            canonical_lat=report_in.lat,
            canonical_lng=report_in.lng,
            address=report_in.address,
            locality=report_in.locality or "Central Ward",
            ward=report_in.ward or "Ward 12",
            landmark=report_in.landmark,
            severity=sev_res["severity"].value,
            severity_score=sev_res["severity_score"],
            priority_score=pri_res["priority_score"],
            priority_level=pri_res["priority_level"].value,
            status=IssueStatus.SUBMITTED.value,
            department_id=dept_id,
            report_count=1
        )
        db.add(incident)
        db.flush()

        # Add initial status history for incident
        hist = StatusHistory(
            incident_id=incident.id,
            from_status=None,
            to_status=IssueStatus.SUBMITTED.value,
            changed_by_id=current_user.id,
            note="Citizen initial submission logged via AI reporting wizard."
        )
        db.add(hist)

    # 3. Create Report record
    new_report = Report(
        report_number=report_num,
        user_id=current_user.id,
        incident_id=incident.id,
        category_id=category.id,
        title=report_in.title or incident.title,
        description=report_in.description,
        lat=report_in.lat,
        lng=report_in.lng,
        address=report_in.address,
        locality=report_in.locality,
        ward=report_in.ward,
        landmark=report_in.landmark,
        status=incident.status,
        is_duplicate=is_dupe,
        duplicate_of_incident_id=incident.id if is_dupe else None
    )
    db.add(new_report)
    db.flush()

    # 4. Save image if provided
    if report_in.image_url:
        img = ReportImage(
            report_id=new_report.id,
            incident_id=incident.id,
            image_url=report_in.image_url,
            is_canonical=not is_dupe
        )
        db.add(img)

    # 5. Add notification for citizen
    notif = Notification(
        user_id=current_user.id,
        report_id=new_report.id,
        incident_id=incident.id,
        title="Report Submitted Successfully",
        message=f"Your civic report #{report_num} ({category.name}) has been routed to the municipal team.",
        type="report_submitted"
    )
    db.add(notif)

    db.commit()
    db.refresh(new_report)

    # Format response
    return ReportResponse(
        id=new_report.id,
        report_number=new_report.report_number,
        user_id=new_report.user_id,
        incident_id=new_report.incident_id,
        category_id=new_report.category_id,
        category_name=category.name,
        title=new_report.title,
        description=new_report.description,
        lat=new_report.lat,
        lng=new_report.lng,
        address=new_report.address,
        locality=new_report.locality,
        ward=new_report.ward,
        landmark=new_report.landmark,
        status=IssueStatus(new_report.status),
        is_duplicate=new_report.is_duplicate,
        images=[
            {
                "id": img.id,
                "image_url": img.image_url,
                "thumbnail_url": img.thumbnail_url,
                "file_size": img.file_size,
                "is_canonical": img.is_canonical,
                "created_at": img.created_at
            }
            for img in new_report.images
        ],
        created_at=new_report.created_at,
        updated_at=new_report.updated_at
    )

@router.get("", response_model=List[ReportResponse])
def get_reports(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(Report).order_by(Report.created_at.desc())
    # Citizens only see their own reports in reports endpoint
    if current_user.role == UserRole.CITIZEN.value:
        query = query.filter(Report.user_id == current_user.id)
    
    reports = query.all()
    result = []
    for r in reports:
        result.append(
            ReportResponse(
                id=r.id,
                report_number=r.report_number,
                user_id=r.user_id,
                incident_id=r.incident_id,
                category_id=r.category_id,
                category_name=r.category.name if r.category else "Civic Issue",
                title=r.title,
                description=r.description,
                lat=r.lat,
                lng=r.lng,
                address=r.address,
                locality=r.locality,
                ward=r.ward,
                landmark=r.landmark,
                status=IssueStatus(r.status),
                is_duplicate=r.is_duplicate,
                images=[
                    {
                        "id": img.id,
                        "image_url": img.image_url,
                        "thumbnail_url": img.thumbnail_url,
                        "file_size": img.file_size,
                        "is_canonical": img.is_canonical,
                        "created_at": img.created_at
                    }
                    for img in r.images
                ],
                created_at=r.created_at,
                updated_at=r.updated_at
            )
        )
    return result

@router.get("/{id}", response_model=ReportResponse)
def get_report_by_id(
    id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    r = db.query(Report).filter(Report.id == id).first()
    if not r:
        raise HTTPException(status_code=404, detail="Report not found")
    
    # Check permissions
    if current_user.role == UserRole.CITIZEN.value and r.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Access forbidden to this report")

    return ReportResponse(
        id=r.id,
        report_number=r.report_number,
        user_id=r.user_id,
        incident_id=r.incident_id,
        category_id=r.category_id,
        category_name=r.category.name if r.category else "Civic Issue",
        title=r.title,
        description=r.description,
        lat=r.lat,
        lng=r.lng,
        address=r.address,
        locality=r.locality,
        ward=r.ward,
        landmark=r.landmark,
        status=IssueStatus(r.status),
        is_duplicate=r.is_duplicate,
        images=[
            {
                "id": img.id,
                "image_url": img.image_url,
                "thumbnail_url": img.thumbnail_url,
                "file_size": img.file_size,
                "is_canonical": img.is_canonical,
                "created_at": img.created_at
            }
            for img in r.images
        ],
        created_at=r.created_at,
        updated_at=r.updated_at
    )
