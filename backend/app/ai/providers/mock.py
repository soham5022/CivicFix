import random
import hashlib
from datetime import datetime
from typing import Dict, Any, List, Optional
from app.ai.base import AIProvider
from app.schemas.schemas import AIAnalysisResponse, AIVerificationResponse, BoundingBox
from app.core.status import SeverityLevel, VerificationStatus
from app.core.engines import SeverityEngine, RoutingEngine

HEURISTIC_CATEGORIES = [
    {
        "keywords": ["pothole", "crater", "asphalt", "hole", "cavity"],
        "category": "Pothole",
        "category_code": "pothole",
        "default_size": "large",
        "boxes": [{"box_2d": [320, 240, 680, 760], "label": "Pothole cavity", "confidence": 0.94}],
        "damage_indicators": ["Subsurface erosion", "Rim fragmentation", "Asphalt depth > 8cm"],
        "explanation": "Severe road-surface cavity detected with high depth and irregular perimeter, posing immediate vehicular suspension and motorcycle hazard."
    },
    {
        "keywords": ["road", "crack", "tar", "pavement", "tarmac", "damaged_road"],
        "category": "Damaged Road",
        "category_code": "damaged_road",
        "default_size": "medium",
        "boxes": [{"box_2d": [250, 180, 740, 850], "label": "Alligator cracking", "confidence": 0.89}],
        "damage_indicators": ["Extensive longitudinal fissures", "Sub-base subsidence", "Roughness index critical"],
        "explanation": "Extensive structural road fissures and alligator cracking detected, indicating sub-base deterioration."
    },
    {
        "keywords": ["garbage", "trash", "waste", "dump", "litter", "debris"],
        "category": "Garbage Accumulation",
        "category_code": "garbage_accumulation",
        "default_size": "large",
        "boxes": [{"box_2d": [280, 210, 810, 820], "label": "Solid waste pile", "confidence": 0.96}],
        "damage_indicators": ["Organic decomposition risk", "Pedestrian obstruction", "Illegal dumping volume > 2m³"],
        "explanation": "Substantial open solid waste pile accumulating on roadside, creating sanitation concerns and sidewalk obstruction."
    },
    {
        "keywords": ["light", "streetlight", "lamp", "pole", "dark"],
        "category": "Broken Streetlight",
        "category_code": "broken_streetlight",
        "default_size": "medium",
        "boxes": [{"box_2d": [80, 390, 480, 610], "label": "Damaged Luminaire / Wiring", "confidence": 0.91}],
        "damage_indicators": ["Shattered fixture casing", "Exposed wiring conduit", "No illumination output"],
        "explanation": "Street luminaire enclosure fractured with damaged mounting arm, eliminating illumination for pedestrian safety."
    },
    {
        "keywords": ["water", "leak", "pipe", "burst", "flood"],
        "category": "Water Leakage",
        "category_code": "water_leakage",
        "default_size": "medium",
        "boxes": [{"box_2d": [390, 260, 780, 730], "label": "Pressurized water upwelling", "confidence": 0.93}],
        "damage_indicators": ["Pressurized ground seepage", "Potable water wastage", "Sub-surface road weakening"],
        "explanation": "Active underground pipeline leakage causing pooling on the roadway and risk of roadbed collapse."
    },
    {
        "keywords": ["tree", "branch", "fallen", "log", "trunk"],
        "category": "Fallen Tree",
        "category_code": "fallen_tree",
        "default_size": "large",
        "boxes": [{"box_2d": [200, 120, 820, 880], "label": "Fallen tree trunk & canopy", "confidence": 0.97}],
        "damage_indicators": ["Right-of-way blockage", "Entangled overhead cables", "Heavy wood hazard"],
        "explanation": "Large fallen bough blocking vehicular lane with minor entanglement of overhead utilities."
    },
    {
        "keywords": ["footpath", "sidewalk", "paver", "walkway", "curb"],
        "category": "Damaged Footpath",
        "category_code": "damaged_footpath",
        "default_size": "medium",
        "boxes": [{"box_2d": [410, 220, 780, 780], "label": "Broken paver block", "confidence": 0.88}],
        "damage_indicators": ["Dislodged paver stones", "Trip hazard step > 5cm", "Accessibility barrier"],
        "explanation": "Displaced pedestrian pavers and crumbled curbing creating tripping hazard for commuters and wheelchair users."
    },
    {
        "keywords": ["drain", "gutter", "manhole", "open_drain", "sewer"],
        "category": "Open Drain",
        "category_code": "open_drain",
        "default_size": "critical",
        "boxes": [{"box_2d": [340, 290, 750, 720], "label": "Uncovered storm drain / manhole", "confidence": 0.95}],
        "damage_indicators": ["Missing safety grating", "Fall hazard depth > 1.5m", "Sewer backup risk"],
        "explanation": "Uncovered roadside drainage pit without warning barricades, posing acute pedestrian fall and vehicle tire trap danger."
    }
]

class MockAIProvider(AIProvider):
    """
    Mock AI Provider simulating object detection, severity scoring, explainability,
    and before/after resolution verification.
    """

    async def analyze_image(
        self,
        image_bytes: bytes,
        filename: Optional[str] = None,
        context: Optional[Dict[str, Any]] = None
    ) -> AIAnalysisResponse:
        fname = (filename or "").lower()
        
        # Match pattern from filename or deterministic hash of image
        matched_heuristic = None
        for h in HEURISTIC_CATEGORIES:
            if any(k in fname for k in h["keywords"]):
                matched_heuristic = h
                break
                
        if not matched_heuristic:
            # Deterministic selection based on image byte hash so repeat images yield consistent outputs
            hash_val = int(hashlib.md5(image_bytes if image_bytes else b"default").hexdigest(), 16)
            matched_heuristic = HEURISTIC_CATEGORIES[hash_val % len(HEURISTIC_CATEGORIES)]
            
        confidence = round(random.uniform(0.89, 0.97), 2)
        category_code = matched_heuristic["category_code"]
        category_name = matched_heuristic["category"]
        
        # Run severity calculation engine
        severity_result = SeverityEngine.calculate_severity(
            category_code=category_code,
            ai_confidence=confidence,
            damage_size=matched_heuristic["default_size"],
            is_high_traffic_area=True,
            proximity_to_sensitive=False,
            report_count=1
        )
        
        # Suggested department routing
        dept_routing = RoutingEngine.recommend_department(category_code)
        
        boxes = [
            BoundingBox(
                box_2d=b["box_2d"],
                label=b["label"],
                confidence=b["confidence"]
            )
            for b in matched_heuristic["boxes"]
        ]
        
        return AIAnalysisResponse(
            category=category_name,
            confidence=confidence,
            severity=severity_result["severity"],
            severity_score=severity_result["severity_score"],
            detected_objects=boxes,
            damage_indicators=matched_heuristic["damage_indicators"],
            explanation=matched_heuristic["explanation"],
            provider="mock",
            suggested_department=dept_routing
        )

    async def generate_embedding(self, image_bytes: bytes) -> List[float]:
        # Generate deterministic 64-dim unit vector
        hash_digest = hashlib.sha256(image_bytes if image_bytes else b"empty").digest()
        random.seed(int.from_bytes(hash_digest[:4], "big"))
        vec = [random.gauss(0, 1) for _ in range(64)]
        norm = sum(x*x for x in vec) ** 0.5
        return [round(x / norm, 4) for x in vec]

    async def verify_resolution(
        self,
        before_image_bytes: Optional[bytes],
        after_image_bytes: bytes,
        category_code: str,
        notes: Optional[str] = None
    ) -> AIVerificationResponse:
        # Simulate comparative visual verification
        confidence = round(random.uniform(0.91, 0.98), 2)
        similarity = round(random.uniform(0.82, 0.94), 2)
        
        explanation = (
            f"Computer vision comparative analysis confirms complete restoration of the "
            f"reported '{category_code.replace('_', ' ').title()}'. "
            f"Surface uniformity score: 94.2%. Hazard indicators successfully cleared. "
            f"Workmanship meets municipal quality benchmarks."
        )
        
        return AIVerificationResponse(
            incident_id="",
            verification_status=VerificationStatus.VERIFIED,
            confidence=confidence,
            similarity_score=similarity,
            explanation=explanation,
            provider="mock",
            created_at=datetime.utcnow()
        )
