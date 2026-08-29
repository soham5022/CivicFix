from enum import Enum
from typing import Dict, List

class IssueStatus(str, Enum):
    SUBMITTED = "SUBMITTED"
    UNDER_REVIEW = "UNDER_REVIEW"
    ASSIGNED = "ASSIGNED"
    IN_PROGRESS = "IN_PROGRESS"
    RESOLUTION_PENDING = "RESOLUTION_PENDING"
    VERIFICATION_PENDING = "VERIFICATION_PENDING"
    RESOLVED = "RESOLVED"
    CLOSED = "CLOSED"
    REJECTED = "REJECTED"

class SeverityLevel(str, Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"
    CRITICAL = "CRITICAL"

class PriorityLevel(str, Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"
    CRITICAL = "CRITICAL"

class UserRole(str, Enum):
    CITIZEN = "CITIZEN"
    AUTHORITY = "AUTHORITY"
    ADMIN = "ADMIN"

class VerificationStatus(str, Enum):
    VERIFIED = "VERIFIED"
    LIKELY_RESOLVED = "LIKELY_RESOLVED"
    UNCERTAIN = "UNCERTAIN"
    NOT_RESOLVED = "NOT_RESOLVED"

# Valid state machine transitions
VALID_TRANSITIONS: Dict[IssueStatus, List[IssueStatus]] = {
    IssueStatus.SUBMITTED: [IssueStatus.UNDER_REVIEW, IssueStatus.ASSIGNED, IssueStatus.REJECTED],
    IssueStatus.UNDER_REVIEW: [IssueStatus.ASSIGNED, IssueStatus.IN_PROGRESS, IssueStatus.REJECTED],
    IssueStatus.ASSIGNED: [IssueStatus.IN_PROGRESS, IssueStatus.UNDER_REVIEW, IssueStatus.REJECTED],
    IssueStatus.IN_PROGRESS: [IssueStatus.RESOLUTION_PENDING, IssueStatus.VERIFICATION_PENDING, IssueStatus.RESOLVED, IssueStatus.ASSIGNED],
    IssueStatus.RESOLUTION_PENDING: [IssueStatus.VERIFICATION_PENDING, IssueStatus.RESOLVED, IssueStatus.IN_PROGRESS],
    IssueStatus.VERIFICATION_PENDING: [IssueStatus.RESOLVED, IssueStatus.CLOSED, IssueStatus.IN_PROGRESS],
    IssueStatus.RESOLVED: [IssueStatus.CLOSED, IssueStatus.IN_PROGRESS],
    IssueStatus.CLOSED: [IssueStatus.IN_PROGRESS], # Can reopen if needed
    IssueStatus.REJECTED: [IssueStatus.UNDER_REVIEW]
}

def is_valid_transition(current_status: IssueStatus, new_status: IssueStatus) -> bool:
    if current_status == new_status:
        return True
    allowed = VALID_TRANSITIONS.get(current_status, [])
    return new_status in allowed
