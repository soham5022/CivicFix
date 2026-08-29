import math
from datetime import datetime, timezone
from typing import Dict, Any, List, Optional, Tuple
from app.core.status import SeverityLevel, PriorityLevel

# Category risk weights
CATEGORY_RISK_WEIGHTS: Dict[str, float] = {
    "open_drain": 0.95,
    "damaged_public_infrastructure": 0.90,
    "fallen_tree": 0.88,
    "pothole": 0.85,
    "damaged_road": 0.82,
    "traffic_signal_issue": 0.80,
    "broken_streetlight": 0.65,
    "water_leakage": 0.60,
    "damaged_footpath": 0.55,
    "garbage_accumulation": 0.50,
    "other": 0.40,
}

# Department default routing
DEPARTMENT_ROUTING_MAP: Dict[str, Dict[str, str]] = {
    "pothole": {"code": "ROADS", "name": "Roads & Infrastructure", "reason": "Road surface hazard requires asphalt patching team."},
    "damaged_road": {"code": "ROADS", "name": "Roads & Infrastructure", "reason": "Structural road damage requires civil maintenance."},
    "damaged_footpath": {"code": "ROADS", "name": "Roads & Infrastructure", "reason": "Pedestrian pathway requires curb & paver restoration."},
    "broken_streetlight": {"code": "ELECTRICAL", "name": "Electrical & Lighting", "reason": "Lighting failure requires electrical line inspection."},
    "traffic_signal_issue": {"code": "TRAFFIC", "name": "Traffic Operations", "reason": "Signal malfunction directly impacts intersection safety."},
    "garbage_accumulation": {"code": "SANITATION", "name": "Solid Waste & Sanitation", "reason": "Waste accumulation requires municipal clearance vehicle."},
    "open_drain": {"code": "DRAINAGE", "name": "Drainage & Sewerage", "reason": "Exposed drain is a high biological and physical hazard."},
    "water_leakage": {"code": "WATER", "name": "Water Supply & Distribution", "reason": "Pressurized pipe or main leakage requires plumbing response."},
    "fallen_tree": {"code": "HORTICULTURE", "name": "Horticulture & Forestry", "reason": "Tree/branch obstruction requires arboriculture unit."},
    "damaged_public_infrastructure": {"code": "MUNICIPAL", "name": "General Municipal Works", "reason": "Public asset damage requires municipal engineering."},
    "other": {"code": "MUNICIPAL", "name": "General Municipal Works", "reason": "General civic inquiry requires administrative triage."}
}

class SeverityEngine:
    @staticmethod
    def calculate_severity(
        category_code: str,
        ai_confidence: float = 0.90,
        damage_size: str = "medium", # small, medium, large, critical
        is_high_traffic_area: bool = False,
        proximity_to_sensitive: bool = False, # school, hospital, transit
        report_count: int = 1
    ) -> Dict[str, Any]:
        cat_key = category_code.lower().replace(" ", "_").replace("-", "_")
        base_weight = CATEGORY_RISK_WEIGHTS.get(cat_key, 0.5)
        
        # Size multiplier
        size_multiplier = {
            "small": 0.7,
            "medium": 1.0,
            "large": 1.3,
            "critical": 1.6
        }.get(damage_size.lower(), 1.0)
        
        # Calculate raw score 0 to 100
        score = base_weight * 50.0 * size_multiplier * min(ai_confidence + 0.1, 1.0)
        
        if is_high_traffic_area:
            score += 15.0
        if proximity_to_sensitive:
            score += 12.0
        if report_count > 1:
            score += min((report_count - 1) * 3.5, 18.0)
            
        score = max(5.0, min(100.0, score))
        score_int = int(round(score))
        
        if score_int >= 80:
            level = SeverityLevel.CRITICAL
        elif score_int >= 60:
            level = SeverityLevel.HIGH
        elif score_int >= 35:
            level = SeverityLevel.MEDIUM
        else:
            level = SeverityLevel.LOW
            
        reasons = []
        if score_int >= 80:
            reasons.append(f"Critical hazard potential for category '{category_code}'")
        elif score_int >= 60:
            reasons.append(f"Significant civic disruption detected ({damage_size} scale)")
        else:
            reasons.append(f"Standard priority maintenance requirement ({damage_size} scale)")
            
        if is_high_traffic_area:
            reasons.append("located in high-traffic transit corridor")
        if proximity_to_sensitive:
            reasons.append("near sensitive public infrastructure")
        if report_count > 1:
            reasons.append(f"supported by {report_count} citizen reports")
            
        explanation = "AI severity assessment: " + ", ".join(reasons) + f" (Score: {score_int}/100)."
        
        return {
            "severity_score": score_int,
            "severity": level,
            "explanation": explanation
        }

class PriorityEngine:
    @staticmethod
    def calculate_priority(
        severity_score: int,
        created_at: datetime,
        report_count: int = 1,
        upvote_count: int = 0,
        is_arterial_road: bool = False
    ) -> Dict[str, Any]:
        now = datetime.now(timezone.utc)
        if created_at.tzinfo is None:
            created_at = created_at.replace(tzinfo=timezone.utc)
            
        age_hours = (now - created_at).total_seconds() / 3600.0
        
        # Priority components:
        # 1. Base from severity score (50%)
        p_severity = severity_score * 0.50
        
        # 2. Aging factor: unresolved issues gain priority over time (+1.5 pts per 24h, cap 25 pts)
        p_age = min(25.0, (age_hours / 24.0) * 1.5)
        
        # 3. Citizen volume impact (+3 pts per duplicate report, +1 pt per citizen upvote, cap 25 pts)
        p_volume = min(25.0, (report_count - 1) * 3.0 + upvote_count * 1.0)
        
        # 4. Arterial bonus
        p_arterial = 10.0 if is_arterial_road else 0.0
        
        total_priority = min(100.0, max(0.0, p_severity + p_age + p_volume + p_arterial))
        total_priority_int = int(round(total_priority))
        
        if total_priority_int >= 80:
            level = PriorityLevel.CRITICAL
        elif total_priority_int >= 60:
            level = PriorityLevel.HIGH
        elif total_priority_int >= 35:
            level = PriorityLevel.MEDIUM
        else:
            level = PriorityLevel.LOW
            
        explanation = (
            f"Calculated priority score {total_priority_int}/100: "
            f"Severity component ({p_severity:.1f} pts), "
            f"Age factor ({p_age:.1f} pts for {age_hours:.1f}h open), "
            f"Citizen impact ({p_volume:.1f} pts with {report_count} reports)."
        )
        
        return {
            "priority_score": total_priority_int,
            "priority_level": level,
            "explanation": explanation
        }

class RoutingEngine:
    @staticmethod
    def recommend_department(category_code: str) -> Dict[str, str]:
        cat_key = category_code.lower().replace(" ", "_").replace("-", "_")
        return DEPARTMENT_ROUTING_MAP.get(
            cat_key,
            {"code": "MUNICIPAL", "name": "General Municipal Works", "reason": "Default civic triage assignment."}
        )

# Geospatial Haversine calculation helper
def calculate_haversine_distance_meters(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    R = 6371000.0  # Earth radius in meters
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    delta_phi = math.radians(lat2 - lat1)
    delta_lambda = math.radians(lon2 - lon1)

    a = math.sin(delta_phi / 2.0) ** 2 + math.cos(phi1) * math.cos(phi2) * (math.sin(delta_lambda / 2.0) ** 2)
    c = 2.0 * math.atan2(math.sqrt(a), math.sqrt(1.0 - a))

    return R * c
