"""CivicFix Issue Categories and Classification Mappings"""

CIVIC_CATEGORIES = {
    "pothole": {"name": "Pothole", "department": "ROADS", "risk_weight": 0.85},
    "damaged_road": {"name": "Damaged Road", "department": "ROADS", "risk_weight": 0.82},
    "broken_streetlight": {"name": "Broken Streetlight", "department": "ELECTRICAL", "risk_weight": 0.65},
    "garbage_accumulation": {"name": "Garbage Accumulation", "department": "SANITATION", "risk_weight": 0.50},
    "water_leakage": {"name": "Water Leakage", "department": "WATER", "risk_weight": 0.60},
    "damaged_footpath": {"name": "Damaged Footpath", "department": "ROADS", "risk_weight": 0.55},
    "fallen_tree": {"name": "Fallen Tree", "department": "HORTICULTURE", "risk_weight": 0.88},
    "damaged_public_infrastructure": {"name": "Damaged Infrastructure", "department": "MUNICIPAL", "risk_weight": 0.70},
    "open_drain": {"name": "Open Drain", "department": "DRAINAGE", "risk_weight": 0.95},
    "traffic_signal_issue": {"name": "Traffic Signal", "department": "TRAFFIC", "risk_weight": 0.80},
    "other": {"name": "Other", "department": "MUNICIPAL", "risk_weight": 0.40},
}
