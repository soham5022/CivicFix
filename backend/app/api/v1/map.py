from typing import List, Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.models import Incident, IssueCategory
from app.schemas.schemas import MapIssueItem, MapHotspotItem
from app.core.status import IssueStatus, SeverityLevel
from app.core.engines import calculate_haversine_distance_meters

router = APIRouter()

@router.get("/issues", response_model=List[MapIssueItem])
def get_map_issues(
    category_id: Optional[str] = None,
    status_filter: Optional[str] = Query(None, alias="status"),
    severity: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(Incident).join(IssueCategory)

    if category_id:
        query = query.filter(Incident.category_id == category_id)

    if status_filter:
        query = query.filter(Incident.status == status_filter.upper())

    if severity:
        query = query.filter(Incident.severity == severity.upper())

    incidents = query.all()
    res = []
    for inc in incidents:
        thumb = None
        if inc.images:
            thumb = inc.images[0].image_url
        elif inc.reports and inc.reports[0].images:
            thumb = inc.reports[0].images[0].image_url

        res.append(
            MapIssueItem(
                id=inc.id,
                incident_number=inc.incident_number,
                category_id=inc.category_id,
                category_name=inc.category.name if inc.category else "Civic Issue",
                category_code=inc.category.code if inc.category else "issue",
                title=inc.title,
                lat=inc.canonical_lat,
                lng=inc.canonical_lng,
                address=inc.address,
                locality=inc.locality,
                severity=SeverityLevel(inc.severity),
                severity_score=inc.severity_score,
                priority_score=inc.priority_score,
                status=IssueStatus(inc.status),
                report_count=inc.report_count,
                image_url=thumb,
                created_at=inc.created_at
            )
        )
    return res

@router.get("/hotspots", response_model=List[MapHotspotItem])
def get_map_hotspots(
    db: Session = Depends(get_db)
):
    # Cluster active incidents within 500m to identify municipal hotspots
    active_incidents = (
        db.query(Incident)
        .join(IssueCategory)
        .filter(Incident.status.notin_([IssueStatus.CLOSED.value, IssueStatus.REJECTED.value]))
        .all()
    )

    hotspots: List[MapHotspotItem] = []
    visited_ids = set()

    for inc in active_incidents:
        if inc.id in visited_ids:
            continue

        cluster = [inc]
        for other in active_incidents:
            if other.id != inc.id and other.id not in visited_ids:
                dist = calculate_haversine_distance_meters(
                    inc.canonical_lat, inc.canonical_lng,
                    other.canonical_lat, other.canonical_lng
                )
                if dist <= 450.0:
                    cluster.append(other)

        if len(cluster) >= 2:
            for c in cluster:
                visited_ids.add(c.id)

            # Determine dominant category
            categories = [c.category.name for c in cluster if c.category]
            primary_cat = max(set(categories), key=categories.count) if categories else "Roads"
            
            # Center of mass
            avg_lat = sum(c.canonical_lat for c in cluster) / len(cluster)
            avg_lng = sum(c.canonical_lng for c in cluster) / len(cluster)
            
            # Severity assessment
            max_sev_score = max(c.severity_score for c in cluster)
            sev_level = SeverityLevel.CRITICAL if max_sev_score >= 80 else (SeverityLevel.HIGH if max_sev_score >= 60 else SeverityLevel.MEDIUM)

            hotspots.append(
                MapHotspotItem(
                    id=f"hotspot-{inc.id[:8]}",
                    name=f"{inc.locality or 'Corridor'} Civic Hotspot",
                    lat=avg_lat,
                    lng=avg_lng,
                    radius_meters=450.0,
                    incident_count=len(cluster),
                    primary_category=primary_cat,
                    severity_level=sev_level,
                    explanation=f"High density cluster: {len(cluster)} active {primary_cat.lower()} incidents reported within 450m radius."
                )
            )

    return hotspots
