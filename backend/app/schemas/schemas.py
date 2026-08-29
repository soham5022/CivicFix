from datetime import datetime
from typing import List, Optional, Dict, Any
from pydantic import BaseModel, EmailStr, Field
from app.core.status import IssueStatus, SeverityLevel, PriorityLevel, UserRole, VerificationStatus

# --- Auth & User Schemas ---
class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: "UserResponse"

class TokenPayload(BaseModel):
    sub: Optional[str] = None
    role: Optional[str] = None
    exp: Optional[int] = None

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class RegisterRequest(BaseModel):
    email: EmailStr
    password: str
    full_name: str
    role: UserRole = UserRole.CITIZEN
    phone: Optional[str] = None
    department_id: Optional[str] = None

class UserResponse(BaseModel):
    id: str
    email: EmailStr
    full_name: str
    role: UserRole
    phone: Optional[str] = None
    department_id: Optional[str] = None
    avatar_url: Optional[str] = None
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True

# --- Department & Category Schemas ---
class DepartmentBase(BaseModel):
    name: str
    code: str
    contact_email: EmailStr
    phone: Optional[str] = None
    description: Optional[str] = None

class DepartmentCreate(DepartmentBase):
    pass

class DepartmentResponse(DepartmentBase):
    id: str
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True

class IssueCategoryBase(BaseModel):
    name: str
    code: str
    description: Optional[str] = None
    default_department_id: Optional[str] = None
    default_severity: SeverityLevel = SeverityLevel.MEDIUM
    icon: str = "AlertCircle"

class IssueCategoryCreate(IssueCategoryBase):
    pass

class IssueCategoryResponse(IssueCategoryBase):
    id: str
    is_active: bool
    default_department: Optional[DepartmentResponse] = None

    class Config:
        from_attributes = True

# --- Image Schemas ---
class ImageResponse(BaseModel):
    id: str
    image_url: str
    thumbnail_url: Optional[str] = None
    file_size: Optional[int] = None
    is_canonical: bool
    created_at: datetime

    class Config:
        from_attributes = True

class ResolutionImageResponse(BaseModel):
    id: str
    image_url: str
    uploaded_by_id: Optional[str] = None
    notes: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

# --- AI Schemas ---
class BoundingBox(BaseModel):
    box_2d: List[float] = [] # [ymin, xmin, ymax, xmax] normalized 0-1000
    label: str
    confidence: float

class AIAnalysisResponse(BaseModel):
    category: str
    category_id: Optional[str] = None
    confidence: float
    severity: SeverityLevel
    severity_score: int
    detected_objects: List[BoundingBox] = []
    damage_indicators: List[str] = []
    explanation: str
    provider: str = "mock"
    suggested_department: Optional[Dict[str, str]] = None

class AIVerificationRequest(BaseModel):
    incident_id: str
    before_image_url: Optional[str] = None
    after_image_url: str

class AIVerificationResponse(BaseModel):
    id: Optional[str] = None
    incident_id: str
    verification_status: VerificationStatus
    confidence: float
    similarity_score: float
    explanation: str
    provider: str = "mock"
    created_at: datetime = Field(default_factory=datetime.utcnow)

# --- Duplicate Detection Schemas ---
class DuplicateCandidate(BaseModel):
    incident_id: str
    incident_number: str
    title: str
    category_name: str
    status: IssueStatus
    distance_meters: float
    similarity_score: float # 0.0 to 1.0
    image_url: Optional[str] = None
    address: str
    report_count: int
    created_at: datetime

class DuplicateCheckRequest(BaseModel):
    category_code: str
    lat: float
    lng: float
    image_url: Optional[str] = None
    description: Optional[str] = None

class DuplicateCheckResponse(BaseModel):
    possible_duplicates_found: bool
    matched_count: int
    duplicates: List[DuplicateCandidate] = []
    message: str

# --- Report Schemas ---
class ReportCreate(BaseModel):
    category_id: str
    title: Optional[str] = None
    description: str
    lat: float
    lng: float
    address: str
    locality: Optional[str] = None
    ward: Optional[str] = None
    landmark: Optional[str] = None
    image_url: Optional[str] = None
    
    # Duplicate linking choice if citizen picked "Join Existing Incident"
    join_incident_id: Optional[str] = None

class ReportResponse(BaseModel):
    id: str
    report_number: str
    user_id: str
    incident_id: Optional[str] = None
    category_id: str
    category_name: Optional[str] = None
    title: Optional[str] = None
    description: str
    lat: float
    lng: float
    address: str
    locality: Optional[str] = None
    ward: Optional[str] = None
    landmark: Optional[str] = None
    status: IssueStatus
    is_duplicate: bool
    images: List[ImageResponse] = []
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

# --- Incident Schemas ---
class StatusHistoryResponse(BaseModel):
    id: str
    from_status: Optional[str] = None
    to_status: str
    changed_by_name: Optional[str] = None
    note: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

class NoteResponse(BaseModel):
    id: str
    user_id: str
    author_name: Optional[str] = None
    content: str
    is_internal: bool
    created_at: datetime

    class Config:
        from_attributes = True

class NoteCreate(BaseModel):
    content: str
    is_internal: bool = True

class IncidentResponse(BaseModel):
    id: str
    incident_number: str
    category_id: str
    category_name: Optional[str] = None
    category_icon: Optional[str] = None
    title: str
    description: str
    canonical_lat: float
    canonical_lng: float
    address: str
    locality: Optional[str] = None
    ward: Optional[str] = None
    landmark: Optional[str] = None
    severity: SeverityLevel
    severity_score: int
    priority_score: int
    priority_level: PriorityLevel
    status: IssueStatus
    department_id: Optional[str] = None
    department_name: Optional[str] = None
    assigned_officer_id: Optional[str] = None
    assigned_officer_name: Optional[str] = None
    report_count: int
    upvote_count: int
    resolution_verified: bool
    thumbnail_url: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    resolved_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class IncidentDetailResponse(IncidentResponse):
    reports: List[ReportResponse] = []
    images: List[ImageResponse] = []
    resolution_images: List[ResolutionImageResponse] = []
    status_history: List[StatusHistoryResponse] = []
    notes: List[NoteResponse] = []
    ai_verifications: List[AIVerificationResponse] = []

class IncidentStatusUpdate(BaseModel):
    status: IssueStatus
    note: Optional[str] = None

class IncidentAssignRequest(BaseModel):
    department_id: Optional[str] = None
    assigned_officer_id: Optional[str] = None
    note: Optional[str] = None

class IncidentResolutionUpload(BaseModel):
    after_image_url: str
    resolution_notes: str
    trigger_verification: bool = True

# --- Notification Schemas ---
class NotificationResponse(BaseModel):
    id: str
    user_id: str
    report_id: Optional[str] = None
    incident_id: Optional[str] = None
    title: str
    message: str
    type: str
    is_read: bool
    created_at: datetime

    class Config:
        from_attributes = True

# --- Map & Spatial Schemas ---
class MapIssueItem(BaseModel):
    id: str
    incident_number: str
    category_id: str
    category_name: str
    category_code: str
    title: str
    lat: float
    lng: float
    address: str
    locality: Optional[str] = None
    severity: SeverityLevel
    severity_score: int
    priority_score: int
    status: IssueStatus
    report_count: int
    image_url: Optional[str] = None
    created_at: datetime

class MapHotspotItem(BaseModel):
    id: str
    name: str
    lat: float
    lng: float
    radius_meters: float
    incident_count: int
    primary_category: str
    severity_level: SeverityLevel
    explanation: str

# --- Analytics Schemas ---
class AnalyticsOverviewResponse(BaseModel):
    total_reports: int
    total_incidents: int
    active_incidents: int
    resolved_incidents: int
    critical_incidents: int
    unassigned_incidents: int
    avg_resolution_hours: float
    resolution_rate_percentage: float
    department_distribution: List[Dict[str, Any]]
    category_distribution: List[Dict[str, Any]]
    severity_distribution: List[Dict[str, Any]]
    status_distribution: List[Dict[str, Any]]
    hotspots: List[MapHotspotItem]

class AnalyticsTrendsResponse(BaseModel):
    daily_reports: List[Dict[str, Any]]
    resolution_time_trends: List[Dict[str, Any]]
    aging_summary: Dict[str, int]
