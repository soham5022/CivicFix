import uuid
from datetime import datetime, timezone
from sqlalchemy import (
    Column, String, Integer, Float, Boolean, DateTime, ForeignKey, Text
)
from sqlalchemy.orm import relationship
from app.db.session import Base
from app.core.status import IssueStatus, SeverityLevel, PriorityLevel, UserRole, VerificationStatus

def generate_uuid() -> str:
    return str(uuid.uuid4())

def utc_now() -> datetime:
    return datetime.now(timezone.utc)

class User(Base):
    __tablename__ = "users"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    full_name = Column(String(255), nullable=False)
    role = Column(String(50), default=UserRole.CITIZEN.value, nullable=False)
    phone = Column(String(50), nullable=True)
    department_id = Column(String(36), ForeignKey("departments.id"), nullable=True)
    avatar_url = Column(String(500), nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=utc_now)

    department = relationship("Department", back_populates="officers")
    reports = relationship("Report", back_populates="user")
    assigned_incidents = relationship("Incident", back_populates="assigned_officer", foreign_keys="Incident.assigned_officer_id")
    notifications = relationship("Notification", back_populates="user")
    notes = relationship("Note", back_populates="author")

class Department(Base):
    __tablename__ = "departments"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    name = Column(String(255), nullable=False)
    code = Column(String(50), unique=True, index=True, nullable=False)
    contact_email = Column(String(255), nullable=False)
    phone = Column(String(50), nullable=True)
    description = Column(Text, nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=utc_now)

    officers = relationship("User", back_populates="department")
    incidents = relationship("Incident", back_populates="department")
    categories = relationship("IssueCategory", back_populates="default_department")

class IssueCategory(Base):
    __tablename__ = "issue_categories"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    name = Column(String(255), nullable=False)
    code = Column(String(50), unique=True, index=True, nullable=False)
    description = Column(Text, nullable=True)
    default_department_id = Column(String(36), ForeignKey("departments.id"), nullable=True)
    default_severity = Column(String(50), default=SeverityLevel.MEDIUM.value)
    icon = Column(String(50), default="AlertCircle")
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=utc_now)

    default_department = relationship("Department", back_populates="categories")
    incidents = relationship("Incident", back_populates="category")
    reports = relationship("Report", back_populates="category")

class Incident(Base):
    __tablename__ = "incidents"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    incident_number = Column(String(50), unique=True, index=True, nullable=False)
    category_id = Column(String(36), ForeignKey("issue_categories.id"), nullable=False)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)
    
    # Location
    canonical_lat = Column(Float, nullable=False, index=True)
    canonical_lng = Column(Float, nullable=False, index=True)
    address = Column(String(500), nullable=False)
    locality = Column(String(255), nullable=True, index=True)
    ward = Column(String(100), nullable=True, index=True)
    landmark = Column(String(255), nullable=True)
    
    # AI & Severity Engine
    severity = Column(String(50), default=SeverityLevel.MEDIUM.value, nullable=False, index=True)
    severity_score = Column(Integer, default=50) # 0 to 100
    priority_score = Column(Integer, default=50, index=True) # 0 to 100
    priority_level = Column(String(50), default=PriorityLevel.MEDIUM.value, nullable=False)
    
    # Status & Department Routing
    status = Column(String(50), default=IssueStatus.SUBMITTED.value, nullable=False, index=True)
    department_id = Column(String(36), ForeignKey("departments.id"), nullable=True, index=True)
    assigned_officer_id = Column(String(36), ForeignKey("users.id"), nullable=True)
    
    # Metrics
    report_count = Column(Integer, default=1)
    upvote_count = Column(Integer, default=0)
    
    # Resolution
    resolution_notes = Column(Text, nullable=True)
    resolution_verified = Column(Boolean, default=False)
    resolved_at = Column(DateTime, nullable=True)
    
    created_at = Column(DateTime, default=utc_now, index=True)
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now)

    category = relationship("IssueCategory", back_populates="incidents")
    department = relationship("Department", back_populates="incidents")
    assigned_officer = relationship("User", back_populates="assigned_incidents", foreign_keys=[assigned_officer_id])
    reports = relationship("Report", back_populates="incident")
    images = relationship("ReportImage", back_populates="incident")
    resolution_images = relationship("ResolutionImage", back_populates="incident")
    status_history = relationship("StatusHistory", back_populates="incident", order_by="StatusHistory.created_at.desc()")
    notes = relationship("Note", back_populates="incident", order_by="Note.created_at.desc()")
    ai_verifications = relationship("AIVerification", back_populates="incident", order_by="AIVerification.created_at.desc()")

class Report(Base):
    __tablename__ = "reports"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    report_number = Column(String(50), unique=True, index=True, nullable=False)
    user_id = Column(String(36), ForeignKey("users.id"), nullable=False, index=True)
    incident_id = Column(String(36), ForeignKey("incidents.id"), nullable=True, index=True)
    category_id = Column(String(36), ForeignKey("issue_categories.id"), nullable=False)
    
    title = Column(String(255), nullable=True)
    description = Column(Text, nullable=False)
    
    lat = Column(Float, nullable=False)
    lng = Column(Float, nullable=False)
    address = Column(String(500), nullable=False)
    locality = Column(String(255), nullable=True)
    ward = Column(String(100), nullable=True)
    landmark = Column(String(255), nullable=True)
    
    status = Column(String(50), default=IssueStatus.SUBMITTED.value, nullable=False)
    
    # Duplicate tracking
    is_duplicate = Column(Boolean, default=False)
    duplicate_similarity = Column(Float, nullable=True)
    duplicate_of_incident_id = Column(String(36), nullable=True)
    
    created_at = Column(DateTime, default=utc_now, index=True)
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now)

    user = relationship("User", back_populates="reports")
    incident = relationship("Incident", back_populates="reports")
    category = relationship("IssueCategory", back_populates="reports")
    images = relationship("ReportImage", back_populates="report")
    ai_analysis = relationship("AIAnalysis", back_populates="report", uselist=False)
    status_history = relationship("StatusHistory", back_populates="report")

class ReportImage(Base):
    __tablename__ = "report_images"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    report_id = Column(String(36), ForeignKey("reports.id"), nullable=True, index=True)
    incident_id = Column(String(36), ForeignKey("incidents.id"), nullable=True, index=True)
    image_url = Column(String(500), nullable=False)
    thumbnail_url = Column(String(500), nullable=True)
    file_size = Column(Integer, nullable=True)
    width = Column(Integer, nullable=True)
    height = Column(Integer, nullable=True)
    is_canonical = Column(Boolean, default=False)
    created_at = Column(DateTime, default=utc_now)

    report = relationship("Report", back_populates="images")
    incident = relationship("Incident", back_populates="images")

class ResolutionImage(Base):
    __tablename__ = "resolution_images"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    incident_id = Column(String(36), ForeignKey("incidents.id"), nullable=False, index=True)
    image_url = Column(String(500), nullable=False)
    uploaded_by_id = Column(String(36), ForeignKey("users.id"), nullable=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=utc_now)

    incident = relationship("Incident", back_populates="resolution_images")
    verifications = relationship("AIVerification", back_populates="resolution_image")

class AIAnalysis(Base):
    __tablename__ = "ai_analyses"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    report_id = Column(String(36), ForeignKey("reports.id"), unique=True, nullable=False, index=True)
    detected_category = Column(String(100), nullable=False)
    confidence = Column(Float, nullable=False)
    severity_level = Column(String(50), nullable=False)
    severity_score = Column(Integer, nullable=False)
    detected_objects_json = Column(Text, nullable=True) # JSON serialized list of detections
    damage_indicators_json = Column(Text, nullable=True) # JSON serialized damage clues
    embedding_json = Column(Text, nullable=True) # JSON serialized vector
    explanation = Column(Text, nullable=False)
    provider = Column(String(50), default="mock")
    created_at = Column(DateTime, default=utc_now)

    report = relationship("Report", back_populates="ai_analysis")

class AIVerification(Base):
    __tablename__ = "ai_verifications"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    incident_id = Column(String(36), ForeignKey("incidents.id"), nullable=False, index=True)
    resolution_image_id = Column(String(36), ForeignKey("resolution_images.id"), nullable=True)
    verification_status = Column(String(50), default=VerificationStatus.VERIFIED.value, nullable=False)
    confidence = Column(Float, nullable=False)
    similarity_score = Column(Float, nullable=True)
    explanation = Column(Text, nullable=False)
    provider = Column(String(50), default="mock")
    verified_by_id = Column(String(36), ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime, default=utc_now)

    incident = relationship("Incident", back_populates="ai_verifications")
    resolution_image = relationship("ResolutionImage", back_populates="verifications")

class StatusHistory(Base):
    __tablename__ = "status_history"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    incident_id = Column(String(36), ForeignKey("incidents.id"), nullable=True, index=True)
    report_id = Column(String(36), ForeignKey("reports.id"), nullable=True, index=True)
    from_status = Column(String(50), nullable=True)
    to_status = Column(String(50), nullable=False)
    changed_by_id = Column(String(36), ForeignKey("users.id"), nullable=True)
    note = Column(Text, nullable=True)
    created_at = Column(DateTime, default=utc_now)

    incident = relationship("Incident", back_populates="status_history")
    report = relationship("Report", back_populates="status_history")

class Note(Base):
    __tablename__ = "notes"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    incident_id = Column(String(36), ForeignKey("incidents.id"), nullable=False, index=True)
    user_id = Column(String(36), ForeignKey("users.id"), nullable=False)
    content = Column(Text, nullable=False)
    is_internal = Column(Boolean, default=True)
    created_at = Column(DateTime, default=utc_now)

    incident = relationship("Incident", back_populates="notes")
    author = relationship("User", back_populates="notes")

class Notification(Base):
    __tablename__ = "notifications"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id"), nullable=False, index=True)
    report_id = Column(String(36), ForeignKey("reports.id"), nullable=True)
    incident_id = Column(String(36), ForeignKey("incidents.id"), nullable=True)
    title = Column(String(255), nullable=False)
    message = Column(Text, nullable=False)
    type = Column(String(50), default="status_change")
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime, default=utc_now, index=True)

    user = relationship("User", back_populates="notifications")
