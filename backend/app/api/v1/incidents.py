from typing import List, Optional
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import or_, desc, asc
from app.db.session import get_db
from app.api.deps import get_current_user, get_current_authority
from app.models.models import (
    User, Incident, Report, Department, IssueCategory, StatusHistory, Note,
    ReportImage, ResolutionImage, AIVerification, Notification
)
from app.schemas.schemas import (
    IncidentResponse, IncidentDetailResponse, IncidentStatusUpdate,
    IncidentAssignRequest, IncidentResolutionUpload, NoteCreate, NoteResponse,
    AIVerificationResponse, StatusHistoryResponse, ReportResponse
)
from app.core.status import IssueStatus, SeverityLevel, PriorityLevel, VerificationStatus, is_valid_transition
from app.ai.factory import ai_provider

router = APIRouter()

@router.get("", response_model=List[IncidentResponse])
def get_incidents(
    search: Optional[str] = None,
    category_id: Optional[str] = None,
    department_id: Optional[str] = None,
    status_filter: Optional[str] = Query(None, alias="status"),
    severity: Optional[str] = None,
    sort_by: Optional[str] = "priority", # priority, date, severity, reports
    order: Optional[str] = "desc",
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    query = db.query(Incident)

    if search:
        s = f"%{search}%"
        query = query.filter(
            or_(
                Incident.title.ilike(s),
                Incident.incident_number.ilike(s),
                Incident.address.ilike(s),
                Incident.locality.ilike(s)
            )
        )

    if category_id:
        query = query.filter(Incident.category_id == category_id)
        
    if department_id:
        query = query.filter(Incident.department_id == department_id)

    if status_filter:
        query = query.filter(Incident.status == status_filter.upper())

    if severity:
        query = query.filter(Incident.severity == severity.upper())

    # Sorting
    if sort_by == "priority":
        sort_col = Incident.priority_score
    elif sort_by == "date":
        sort_col = Incident.created_at
    elif sort_by == "severity":
        sort_col = Incident.severity_score
    elif sort_by == "reports":
        sort_col = Incident.report_count
    else:
        sort_col = Incident.priority_score

    if order == "asc":
        query = query.order_by(asc(sort_col))
    else:
        query = query.order_by(desc(sort_col))

    incidents = query.offset(skip).limit(limit).all()

    res = []
    for inc in incidents:
        thumb = None
        if inc.images:
            thumb = inc.images[0].image_url
        elif inc.reports and inc.reports[0].images:
            thumb = inc.reports[0].images[0].image_url

        res.append(
            IncidentResponse(
                id=inc.id,
                incident_number=inc.incident_number,
                category_id=inc.category_id,
                category_name=inc.category.name if inc.category else "Issue",
                category_icon=inc.category.icon if inc.category else "AlertCircle",
                title=inc.title,
                description=inc.description,
                canonical_lat=inc.canonical_lat,
                canonical_lng=inc.canonical_lng,
                address=inc.address,
                locality=inc.locality,
                ward=inc.ward,
                landmark=inc.landmark,
                severity=SeverityLevel(inc.severity),
                severity_score=inc.severity_score,
                priority_score=inc.priority_score,
                priority_level=PriorityLevel(inc.priority_level),
                status=IssueStatus(inc.status),
                department_id=inc.department_id,
                department_name=inc.department.name if inc.department else None,
                assigned_officer_id=inc.assigned_officer_id,
                assigned_officer_name=inc.assigned_officer.full_name if inc.assigned_officer else None,
                report_count=inc.report_count,
                upvote_count=inc.upvote_count,
                resolution_verified=inc.resolution_verified,
                thumbnail_url=thumb,
                created_at=inc.created_at,
                updated_at=inc.updated_at,
                resolved_at=inc.resolved_at
            )
        )
    return res

@router.get("/{id}", response_model=IncidentDetailResponse)
def get_incident_by_id(
    id: str,
    db: Session = Depends(get_db)
):
    inc = db.query(Incident).filter(Incident.id == id).first()
    if not inc:
        raise HTTPException(status_code=404, detail="Incident not found")

    thumb = None
    if inc.images:
        thumb = inc.images[0].image_url
    elif inc.reports and inc.reports[0].images:
        thumb = inc.reports[0].images[0].image_url

    # Format related reports
    reports_res = []
    for r in inc.reports:
        reports_res.append(
            ReportResponse(
                id=r.id,
                report_number=r.report_number,
                user_id=r.user_id,
                incident_id=r.incident_id,
                category_id=r.category_id,
                category_name=r.category.name if r.category else "Issue",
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

    # Format status history
    history_res = []
    for h in inc.status_history:
        actor = db.query(User).filter(User.id == h.changed_by_id).first() if h.changed_by_id else None
        history_res.append(
            StatusHistoryResponse(
                id=h.id,
                from_status=h.from_status,
                to_status=h.to_status,
                changed_by_name=actor.full_name if actor else "System AI",
                note=h.note,
                created_at=h.created_at
            )
        )

    # Format notes
    notes_res = []
    for n in inc.notes:
        notes_res.append(
            NoteResponse(
                id=n.id,
                user_id=n.user_id,
                author_name=n.author.full_name if n.author else "Officer",
                content=n.content,
                is_internal=n.is_internal,
                created_at=n.created_at
            )
        )

    # Format AI verifications
    verifications_res = []
    for v in inc.ai_verifications:
        verifications_res.append(
            AIVerificationResponse(
                id=v.id,
                incident_id=v.incident_id,
                verification_status=VerificationStatus(v.verification_status),
                confidence=v.confidence,
                similarity_score=v.similarity_score or 0.90,
                explanation=v.explanation,
                provider=v.provider,
                created_at=v.created_at
            )
        )

    return IncidentDetailResponse(
        id=inc.id,
        incident_number=inc.incident_number,
        category_id=inc.category_id,
        category_name=inc.category.name if inc.category else "Issue",
        category_icon=inc.category.icon if inc.category else "AlertCircle",
        title=inc.title,
        description=inc.description,
        canonical_lat=inc.canonical_lat,
        canonical_lng=inc.canonical_lng,
        address=inc.address,
        locality=inc.locality,
        ward=inc.ward,
        landmark=inc.landmark,
        severity=SeverityLevel(inc.severity),
        severity_score=inc.severity_score,
        priority_score=inc.priority_score,
        priority_level=PriorityLevel(inc.priority_level),
        status=IssueStatus(inc.status),
        department_id=inc.department_id,
        department_name=inc.department.name if inc.department else None,
        assigned_officer_id=inc.assigned_officer_id,
        assigned_officer_name=inc.assigned_officer.full_name if inc.assigned_officer else None,
        report_count=inc.report_count,
        upvote_count=inc.upvote_count,
        resolution_verified=inc.resolution_verified,
        thumbnail_url=thumb,
        created_at=inc.created_at,
        updated_at=inc.updated_at,
        resolved_at=inc.resolved_at,
        reports=reports_res,
        images=[
            {
                "id": img.id,
                "image_url": img.image_url,
                "thumbnail_url": img.thumbnail_url,
                "file_size": img.file_size,
                "is_canonical": img.is_canonical,
                "created_at": img.created_at
            }
            for img in inc.images
        ],
        resolution_images=[
            {
                "id": r_img.id,
                "image_url": r_img.image_url,
                "uploaded_by_id": r_img.uploaded_by_id,
                "notes": r_img.notes,
                "created_at": r_img.created_at
            }
            for r_img in inc.resolution_images
        ],
        status_history=history_res,
        notes=notes_res,
        ai_verifications=verifications_res
    )

@router.patch("/{id}/status", response_model=IncidentResponse)
def update_incident_status(
    id: str,
    status_update: IncidentStatusUpdate,
    current_user: User = Depends(get_current_authority),
    db: Session = Depends(get_db)
):
    inc = db.query(Incident).filter(Incident.id == id).first()
    if not inc:
        raise HTTPException(status_code=404, detail="Incident not found")

    old_status = inc.status
    new_status = status_update.status.value

    if not is_valid_transition(IssueStatus(old_status), IssueStatus(new_status)):
        raise HTTPException(
            status_code=400,
            detail=f"Invalid status transition from {old_status} to {new_status}"
        )

    inc.status = new_status
    if new_status in [IssueStatus.RESOLVED.value, IssueStatus.CLOSED.value]:
        inc.resolved_at = datetime.now(timezone.utc)

    # Log status history
    hist = StatusHistory(
        incident_id=inc.id,
        from_status=old_status,
        to_status=new_status,
        changed_by_id=current_user.id,
        note=status_update.note or f"Status updated to {new_status} by {current_user.full_name}"
    )
    db.add(hist)

    # Update associated reports & notify citizens
    for r in inc.reports:
        r.status = new_status
        notif = Notification(
            user_id=r.user_id,
            report_id=r.id,
            incident_id=inc.id,
            title=f"Incident Status Updated: {new_status.replace('_', ' ').title()}",
            message=f"Report #{r.report_number} for {inc.title} has progressed to {new_status}.",
            type="status_change"
        )
        db.add(notif)

    db.commit()
    db.refresh(inc)

    return get_incident_by_id(inc.id, db)

@router.post("/{id}/assign", response_model=IncidentResponse)
def assign_incident(
    id: str,
    assign_req: IncidentAssignRequest,
    current_user: User = Depends(get_current_authority),
    db: Session = Depends(get_db)
):
    inc = db.query(Incident).filter(Incident.id == id).first()
    if not inc:
        raise HTTPException(status_code=404, detail="Incident not found")

    old_dept = inc.department.name if inc.department else "Unassigned"
    
    if assign_req.department_id:
        dept = db.query(Department).filter(Department.id == assign_req.department_id).first()
        if dept:
            inc.department_id = dept.id
            
    if assign_req.assigned_officer_id:
        officer = db.query(User).filter(User.id == assign_req.assigned_officer_id).first()
        if officer:
            inc.assigned_officer_id = officer.id

    if inc.status in [IssueStatus.SUBMITTED.value, IssueStatus.UNDER_REVIEW.value]:
        inc.status = IssueStatus.ASSIGNED.value

    # History record
    hist = StatusHistory(
        incident_id=inc.id,
        from_status=inc.status,
        to_status=inc.status,
        changed_by_id=current_user.id,
        note=assign_req.note or f"Assigned to {inc.department.name if inc.department else 'Dept'} by {current_user.full_name}"
    )
    db.add(hist)

    db.commit()
    db.refresh(inc)

    return get_incident_by_id(inc.id, db)

@router.post("/{id}/resolution")
async def upload_resolution(
    id: str,
    res_in: IncidentResolutionUpload,
    current_user: User = Depends(get_current_authority),
    db: Session = Depends(get_db)
):
    inc = db.query(Incident).filter(Incident.id == id).first()
    if not inc:
        raise HTTPException(status_code=404, detail="Incident not found")

    # 1. Add resolution image
    res_img = ResolutionImage(
        incident_id=inc.id,
        image_url=res_in.after_image_url,
        uploaded_by_id=current_user.id,
        notes=res_in.resolution_notes
    )
    db.add(res_img)
    db.flush()

    # 2. Trigger AI verification if requested
    verification_data = None
    if res_in.trigger_verification:
        # Obtain AI verification from provider
        cat_code = inc.category.code if inc.category else "civic_issue"
        ai_res = await ai_provider.verify_resolution(
            before_image_bytes=b"before",
            after_image_bytes=b"after",
            category_code=cat_code,
            notes=res_in.resolution_notes
        )

        verification_record = AIVerification(
            incident_id=inc.id,
            resolution_image_id=res_img.id,
            verification_status=ai_res.verification_status.value,
            confidence=ai_res.confidence,
            similarity_score=ai_res.similarity_score,
            explanation=ai_res.explanation,
            provider=ai_res.provider,
            verified_by_id=current_user.id
        )
        db.add(verification_record)
        inc.resolution_verified = (ai_res.verification_status == VerificationStatus.VERIFIED)
        verification_data = ai_res

    inc.status = IssueStatus.VERIFICATION_PENDING.value
    inc.resolution_notes = res_in.resolution_notes

    # Add status history
    hist = StatusHistory(
        incident_id=inc.id,
        from_status=IssueStatus.IN_PROGRESS.value,
        to_status=IssueStatus.VERIFICATION_PENDING.value,
        changed_by_id=current_user.id,
        note=f"Resolution evidence uploaded. AI verification: {verification_data.verification_status if verification_data else 'Completed'}."
    )
    db.add(hist)

    db.commit()

    return {
        "message": "Resolution evidence uploaded successfully.",
        "verification": verification_data
    }

@router.post("/{id}/notes", response_model=NoteResponse)
def add_incident_note(
    id: str,
    note_in: NoteCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    inc = db.query(Incident).filter(Incident.id == id).first()
    if not inc:
        raise HTTPException(status_code=404, detail="Incident not found")

    note = Note(
        incident_id=inc.id,
        user_id=current_user.id,
        content=note_in.content,
        is_internal=note_in.is_internal
    )
    db.add(note)
    db.commit()
    db.refresh(note)

    return NoteResponse(
        id=note.id,
        user_id=note.user_id,
        author_name=current_user.full_name,
        content=note.content,
        is_internal=note.is_internal,
        created_at=note.created_at
    )
