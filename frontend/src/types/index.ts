export type UserRole = "CITIZEN" | "AUTHORITY" | "ADMIN";

export type IssueStatus =
  | "SUBMITTED"
  | "UNDER_REVIEW"
  | "ASSIGNED"
  | "IN_PROGRESS"
  | "RESOLUTION_PENDING"
  | "VERIFICATION_PENDING"
  | "RESOLVED"
  | "CLOSED"
  | "REJECTED";

export type SeverityLevel = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export type PriorityLevel = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export type VerificationStatus = "VERIFIED" | "LIKELY_RESOLVED" | "UNCERTAIN" | "NOT_RESOLVED";

export interface User {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  phone?: string;
  department_id?: string;
  avatar_url?: string;
  is_active: boolean;
  created_at: string;
}

export interface Department {
  id: string;
  name: string;
  code: string;
  contact_email: string;
  phone?: string;
  description?: string;
  is_active: boolean;
}

export interface IssueCategory {
  id: string;
  name: string;
  code: string;
  description?: string;
  default_department_id?: string;
  default_severity: SeverityLevel;
  icon: string;
  is_active: boolean;
  default_department?: Department;
}

export interface ReportImage {
  id: string;
  image_url: string;
  thumbnail_url?: string;
  file_size?: number;
  is_canonical: boolean;
  created_at: string;
}

export interface ResolutionImage {
  id: string;
  image_url: string;
  uploaded_by_id?: string;
  notes?: string;
  created_at: string;
}

export interface BoundingBox {
  box_2d: number[];
  label: string;
  confidence: number;
}

export interface AIAnalysis {
  category: string;
  category_id?: string;
  confidence: number;
  severity: SeverityLevel;
  severity_score: number;
  detected_objects: BoundingBox[];
  damage_indicators: string[];
  explanation: string;
  provider: string;
  suggested_department?: {
    code: string;
    name: string;
    reason: string;
  };
}

export interface AIVerification {
  id?: string;
  incident_id: string;
  verification_status: VerificationStatus;
  confidence: number;
  similarity_score: number;
  explanation: string;
  provider: string;
  created_at: string;
}

export interface DuplicateCandidate {
  incident_id: string;
  incident_number: string;
  title: string;
  category_name: string;
  status: IssueStatus;
  distance_meters: number;
  similarity_score: number;
  image_url?: string;
  address: string;
  report_count: number;
  created_at: string;
}

export interface StatusHistory {
  id: string;
  from_status?: string;
  to_status: string;
  changed_by_name?: string;
  note?: string;
  created_at: string;
}

export interface Note {
  id: string;
  user_id: string;
  author_name?: string;
  content: string;
  is_internal: boolean;
  created_at: string;
}

export interface Report {
  id: string;
  report_number: string;
  user_id: string;
  incident_id?: string;
  category_id: string;
  category_name?: string;
  title?: string;
  description: string;
  lat: number;
  lng: number;
  address: string;
  locality?: string;
  ward?: string;
  landmark?: string;
  status: IssueStatus;
  is_duplicate: boolean;
  images: ReportImage[];
  created_at: string;
  updated_at: string;
}

export interface Incident {
  id: string;
  incident_number: string;
  category_id: string;
  category_name?: string;
  category_icon?: string;
  title: string;
  description: string;
  canonical_lat: number;
  canonical_lng: number;
  address: string;
  locality?: string;
  ward?: string;
  landmark?: string;
  severity: SeverityLevel;
  severity_score: number;
  priority_score: number;
  priority_level: PriorityLevel;
  status: IssueStatus;
  department_id?: string;
  department_name?: string;
  assigned_officer_id?: string;
  assigned_officer_name?: string;
  report_count: number;
  upvote_count: number;
  resolution_verified: boolean;
  thumbnail_url?: string;
  created_at: string;
  updated_at: string;
  resolved_at?: string;
}

export interface IncidentDetail extends Incident {
  reports: Report[];
  images: ReportImage[];
  resolution_images: ResolutionImage[];
  status_history: StatusHistory[];
  notes: Note[];
  ai_verifications: AIVerification[];
}

export interface Notification {
  id: string;
  user_id: string;
  report_id?: string;
  incident_id?: string;
  title: string;
  message: string;
  type: string;
  is_read: boolean;
  created_at: string;
}

export interface MapIssueItem {
  id: string;
  incident_number: string;
  category_id: string;
  category_name: string;
  category_code: string;
  title: string;
  lat: number;
  lng: number;
  address: string;
  locality?: string;
  severity: SeverityLevel;
  severity_score: number;
  priority_score: number;
  status: IssueStatus;
  report_count: number;
  image_url?: string;
  created_at: string;
}

export interface MapHotspotItem {
  id: string;
  name: string;
  lat: number;
  lng: number;
  radius_meters: number;
  incident_count: number;
  primary_category: string;
  severity_level: SeverityLevel;
  explanation: string;
}

export interface AnalyticsOverview {
  total_reports: number;
  total_incidents: number;
  active_incidents: number;
  resolved_incidents: number;
  critical_incidents: number;
  unassigned_incidents: number;
  avg_resolution_hours: number;
  resolution_rate_percentage: number;
  department_distribution: { name: string; value: number }[];
  category_distribution: { name: string; value: number }[];
  severity_distribution: { name: string; value: number }[];
  status_distribution: { name: string; value: number }[];
  hotspots: MapHotspotItem[];
}

export interface AnalyticsTrends {
  daily_reports: { day: string; submitted: number; resolved: number }[];
  resolution_time_trends: { category: string; hours: number; target: number }[];
  aging_summary: {
    under_24h: number;
    "1_to_3_days": number;
    "4_to_7_days": number;
    over_7_days: number;
  };
}
