import random
from datetime import datetime, timedelta, timezone
from app.db.session import SessionLocal, engine, Base
from app.models.models import (
    User, Department, IssueCategory, Incident, Report, ReportImage,
    ResolutionImage, AIAnalysis, AIVerification, StatusHistory, Note, Notification
)
from app.core.security import get_password_hash
from app.core.status import IssueStatus, SeverityLevel, PriorityLevel, UserRole, VerificationStatus

def seed_database():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        # Check if already seeded
        if db.query(User).count() > 0:
            print("Database already contains data, skipping seed.")
            return

        print("Seeding CivicFix database with demo civic ecosystem...")

        # 1. Departments
        departments_data = [
            {"name": "Roads & Infrastructure", "code": "ROADS", "contact_email": "roads@civicfix.org", "phone": "+91-22-2401-1101", "description": "Responsible for asphalt resurfacing, pothole remediation, curbs, and bridge maintenance."},
            {"name": "Solid Waste & Sanitation", "code": "SANITATION", "contact_email": "sanitation@civicfix.org", "phone": "+91-22-2401-1102", "description": "Oversees municipal garbage collection, dumpster clearance, and public hygiene."},
            {"name": "Electrical & Lighting", "code": "ELECTRICAL", "contact_email": "electrical@civicfix.org", "phone": "+91-22-2401-1103", "description": "Maintains street lamps, municipal power cables, and public lighting fixtures."},
            {"name": "Water Supply & Sewerage", "code": "WATER", "contact_email": "water@civicfix.org", "phone": "+91-22-2401-1104", "description": "Manages potable water distribution mains, pipeline leakages, and storm sewers."},
            {"name": "Horticulture & Forestry", "code": "HORTICULTURE", "contact_email": "trees@civicfix.org", "phone": "+91-22-2401-1105", "description": "Emergency clearance of fallen branches, arboricultural safety, and park upkeep."},
            {"name": "Traffic Operations", "code": "TRAFFIC", "contact_email": "traffic@civicfix.org", "phone": "+91-22-2401-1106", "description": "Traffic signal systems, signage restoration, and junction flow maintenance."},
            {"name": "Drainage & Sewerage", "code": "DRAINAGE", "contact_email": "drainage@civicfix.org", "phone": "+91-22-2401-1107", "description": "Clearing open gutters, stormwater conduits, and missing manhole lids."},
            {"name": "General Municipal Works", "code": "MUNICIPAL", "contact_email": "works@civicfix.org", "phone": "+91-22-2401-1108", "description": "Public asset restoration, bus stops, barriers, and general civic infrastructure."}
        ]

        depts_dict = {}
        for d in departments_data:
            dept = Department(**d)
            db.add(dept)
            db.flush()
            depts_dict[d["code"]] = dept

        # 2. Issue Categories
        categories_data = [
            {"name": "Pothole", "code": "pothole", "description": "Road-surface crater or cavity endangering vehicles and two-wheelers.", "default_department_id": depts_dict["ROADS"].id, "default_severity": SeverityLevel.HIGH.value, "icon": "AlertTriangle"},
            {"name": "Damaged Road", "code": "damaged_road", "description": "Extensive asphalt cracking, sinkhole formation, or trench collapse.", "default_department_id": depts_dict["ROADS"].id, "default_severity": SeverityLevel.HIGH.value, "icon": "Construction"},
            {"name": "Broken Streetlight", "code": "broken_streetlight", "description": "Non-functional streetlight luminaire, exposed wiring, or tilted pole.", "default_department_id": depts_dict["ELECTRICAL"].id, "default_severity": SeverityLevel.MEDIUM.value, "icon": "LightbulbOff"},
            {"name": "Garbage Accumulation", "code": "garbage_accumulation", "description": "Overflowing waste bin, illegal dumping pile, or biological waste on sidewalk.", "default_department_id": depts_dict["SANITATION"].id, "default_severity": SeverityLevel.MEDIUM.value, "icon": "Trash2"},
            {"name": "Water Leakage", "code": "water_leakage", "description": "Pressurized underground main burst, pipeline rupture, or hydrant leak.", "default_department_id": depts_dict["WATER"].id, "default_severity": SeverityLevel.HIGH.value, "icon": "Droplets"},
            {"name": "Damaged Footpath", "code": "damaged_footpath", "description": "Dislodged pavers, broken sidewalk slab, or severe tripping hazard.", "default_department_id": depts_dict["ROADS"].id, "default_severity": SeverityLevel.MEDIUM.value, "icon": "Footprints"},
            {"name": "Fallen Tree", "code": "fallen_tree", "description": "Tree trunk or large bough blocking traffic or entangled with overhead lines.", "default_department_id": depts_dict["HORTICULTURE"].id, "default_severity": SeverityLevel.CRITICAL.value, "icon": "Trees"},
            {"name": "Damaged Public Infrastructure", "code": "damaged_public_infrastructure", "description": "Vandalized bus shelter, broken guardrails, or damaged civic signage.", "default_department_id": depts_dict["MUNICIPAL"].id, "default_severity": SeverityLevel.MEDIUM.value, "icon": "Building"},
            {"name": "Open Drain", "code": "open_drain", "description": "Uncovered roadside storm drain or missing manhole cover posing extreme danger.", "default_department_id": depts_dict["DRAINAGE"].id, "default_severity": SeverityLevel.CRITICAL.value, "icon": "ShieldAlert"},
            {"name": "Traffic Signal Issue", "code": "traffic_signal_issue", "description": "Non-operational traffic light or blinking signal creating intersection danger.", "default_department_id": depts_dict["TRAFFIC"].id, "default_severity": SeverityLevel.HIGH.value, "icon": "Zap"},
            {"name": "Other", "code": "other", "description": "Unclassified civic concern or maintenance request.", "default_department_id": depts_dict["MUNICIPAL"].id, "default_severity": SeverityLevel.LOW.value, "icon": "HelpCircle"}
        ]

        cats_dict = {}
        for c in categories_data:
            cat = IssueCategory(**c)
            db.add(cat)
            db.flush()
            cats_dict[c["code"]] = cat

        # 3. Users (Demo Accounts)
        hashed_pwd = get_password_hash("demo123")
        
        citizen_user = User(
            email="citizen@civicfix.org",
            hashed_password=hashed_pwd,
            full_name="Aarav Sharma",
            role=UserRole.CITIZEN.value,
            phone="+91-98200-11223",
            avatar_url="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80"
        )
        
        citizen_user_2 = User(
            email="priya.patel@civicfix.org",
            hashed_password=hashed_pwd,
            full_name="Priya Patel",
            role=UserRole.CITIZEN.value,
            phone="+91-98200-44556",
            avatar_url="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80"
        )
        
        authority_user = User(
            email="authority@civicfix.org",
            hashed_password=hashed_pwd,
            full_name="Officer Rajesh Deshmukh",
            role=UserRole.AUTHORITY.value,
            phone="+91-98200-77889",
            department_id=depts_dict["ROADS"].id,
            avatar_url="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80"
        )

        admin_user = User(
            email="admin@civicfix.org",
            hashed_password=hashed_pwd,
            full_name="Executive Commissioner Kulkarni",
            role=UserRole.ADMIN.value,
            phone="+91-98200-99000",
            avatar_url="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80"
        )

        db.add_all([citizen_user, citizen_user_2, authority_user, admin_user])
        db.flush()

        # 4. Realistic Seed Incidents & Reports (Mumbai Demo Locations)
        seed_incidents_data = [
            {
                "number": "INC-2608-101",
                "title": "Severe Crater Pothole on Linking Road Junction",
                "cat": "pothole",
                "lat": 19.0596,
                "lng": 72.8295,
                "address": "Linking Road, Bandra West, Mumbai, MH 400050",
                "locality": "Bandra West",
                "ward": "Ward H-West",
                "dept": "ROADS",
                "severity": SeverityLevel.CRITICAL,
                "severity_score": 88,
                "priority_score": 92,
                "priority_level": PriorityLevel.CRITICAL,
                "status": IssueStatus.IN_PROGRESS,
                "report_count": 4,
                "img": "https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800&auto=format&fit=crop&q=80",
                "desc": "Massive deep cavity on northbound fast lane near Shoppers Stop signal. Multiple two-wheeler skidding incidents reported during evening rush hour.",
                "days_ago": 3
            },
            {
                "number": "INC-2608-102",
                "title": "Uncovered Deep Stormwater Drain Gutter",
                "cat": "open_drain",
                "lat": 19.1136,
                "lng": 72.8697,
                "address": "Andheri-Kurla Road, Chakala, Andheri East, Mumbai 400093",
                "locality": "Andheri East",
                "ward": "Ward K-East",
                "dept": "DRAINAGE",
                "severity": SeverityLevel.CRITICAL,
                "severity_score": 94,
                "priority_score": 96,
                "priority_level": PriorityLevel.CRITICAL,
                "status": IssueStatus.ASSIGNED,
                "report_count": 3,
                "img": "https://images.unsplash.com/photo-1541888946425-d0fbb180c5f5?w=800&auto=format&fit=crop&q=80",
                "desc": "Open 5-foot drainage cavity without safety barrier or luminescent warning tape. Immediate pedestrian fall risk near metro station gate 2.",
                "days_ago": 1
            },
            {
                "number": "INC-2608-103",
                "title": "Solid Waste & Plastic Garbage Dump on Footpath",
                "cat": "garbage_accumulation",
                "lat": 19.0178,
                "lng": 72.8478,
                "address": "Dr. Babasaheb Ambedkar Road, Dadar East, Mumbai 400014",
                "locality": "Dadar East",
                "ward": "Ward F-North",
                "dept": "SANITATION",
                "severity": SeverityLevel.MEDIUM,
                "severity_score": 55,
                "priority_score": 62,
                "priority_level": PriorityLevel.HIGH,
                "status": IssueStatus.SUBMITTED,
                "report_count": 2,
                "img": "https://images.unsplash.com/photo-1605600659908-0ef719419d41?w=800&auto=format&fit=crop&q=80",
                "desc": "Extensive waste pile overflowing from municipal bin onto pedestrian walkway, causing foul odor and blocking school route.",
                "days_ago": 2
            },
            {
                "number": "INC-2608-104",
                "title": "Pressurized Water Distribution Pipe Burst",
                "cat": "water_leakage",
                "lat": 19.1197,
                "lng": 72.9051,
                "address": "Hiranandani Business Park Ave, Powai, Mumbai 400076",
                "locality": "Powai",
                "ward": "Ward S",
                "dept": "WATER",
                "severity": SeverityLevel.HIGH,
                "severity_score": 78,
                "priority_score": 84,
                "priority_level": PriorityLevel.CRITICAL,
                "status": IssueStatus.VERIFICATION_PENDING,
                "report_count": 5,
                "img": "https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?w=800&auto=format&fit=crop&q=80",
                "after_img": "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800&auto=format&fit=crop&q=80",
                "desc": "Clean drinking water main ruptured under the asphalt causing substantial geyser and localized road foundation erosion.",
                "days_ago": 4
            },
            {
                "number": "INC-2608-105",
                "title": "Large Banyan Tree Branch Blocking Dual Carriageway",
                "cat": "fallen_tree",
                "lat": 18.9220,
                "lng": 72.8347,
                "address": "Madam Cama Road, Colaba, Mumbai 400001",
                "locality": "Colaba",
                "ward": "Ward A",
                "dept": "HORTICULTURE",
                "severity": SeverityLevel.CRITICAL,
                "severity_score": 90,
                "priority_score": 93,
                "priority_level": PriorityLevel.CRITICAL,
                "status": IssueStatus.CLOSED,
                "report_count": 2,
                "img": "https://images.unsplash.com/photo-1448375240586-882707db888b?w=800&auto=format&fit=crop&q=80",
                "after_img": "https://images.unsplash.com/photo-1513694203232-719a280e022f?w=800&auto=format&fit=crop&q=80",
                "desc": "Heavy bough collapsed across both southbound lanes, tangling with street lighting lines. Successfully cleared by emergency horticulture crane crew.",
                "days_ago": 5
            },
            {
                "number": "INC-2608-106",
                "title": "Non-Functional Streetlight Luminaire Series",
                "cat": "broken_streetlight",
                "lat": 19.0760,
                "lng": 72.8777,
                "address": "LBS Marg, Kurla West, Mumbai 400070",
                "locality": "Kurla West",
                "ward": "Ward L",
                "dept": "ELECTRICAL",
                "severity": SeverityLevel.MEDIUM,
                "severity_score": 48,
                "priority_score": 52,
                "priority_level": PriorityLevel.MEDIUM,
                "status": IssueStatus.UNDER_REVIEW,
                "report_count": 1,
                "img": "https://images.unsplash.com/photo-1509114397022-ed747cca3f65?w=800&auto=format&fit=crop&q=80",
                "desc": "Continuous 200m stretch of highway streetlights pitch black at night, increasing security risks for night shift workers.",
                "days_ago": 2
            },
            {
                "number": "INC-2608-107",
                "title": "Broken Pavers and Uneven Sidewalk Hazard",
                "cat": "damaged_footpath",
                "lat": 19.0028,
                "lng": 72.8152,
                "address": "Worli Sea Face Promenade, Worli, Mumbai 400018",
                "locality": "Worli",
                "ward": "Ward G-South",
                "dept": "ROADS",
                "severity": SeverityLevel.MEDIUM,
                "severity_score": 42,
                "priority_score": 46,
                "priority_level": PriorityLevel.MEDIUM,
                "status": IssueStatus.ASSIGNED,
                "report_count": 2,
                "img": "https://images.unsplash.com/photo-1578885136359-16c8bd4d3a8e?w=800&auto=format&fit=crop&q=80",
                "desc": "Shattered concrete interlocking tiles creating 6-inch tripping drop on main jogging track.",
                "days_ago": 3
            },
            {
                "number": "INC-2608-108",
                "title": "Faulty Traffic Signal Malfunctioning on High-Speed Corridor",
                "cat": "traffic_signal_issue",
                "lat": 19.0553,
                "lng": 72.8315,
                "address": "Turner Road & SV Road Junction, Bandra West, Mumbai 400050",
                "locality": "Bandra West",
                "ward": "Ward H-West",
                "dept": "TRAFFIC",
                "severity": SeverityLevel.HIGH,
                "severity_score": 82,
                "priority_score": 88,
                "priority_level": PriorityLevel.CRITICAL,
                "status": IssueStatus.IN_PROGRESS,
                "report_count": 3,
                "img": "https://images.unsplash.com/photo-1543872084-c7bd3822856f?w=800&auto=format&fit=crop&q=80",
                "desc": "Signal lights permanently stuck on amber flashing mode, causing major gridlock and pedestrian near-misses.",
                "days_ago": 1
            },
            {
                "number": "INC-2608-109",
                "title": "Vandalized Bus Shelter Glass and Damaged Seating",
                "cat": "damaged_public_infrastructure",
                "lat": 19.0222,
                "lng": 72.8428,
                "address": "Shivaji Park South Gate, Dadar West, Mumbai 400028",
                "locality": "Dadar West",
                "ward": "Ward G-North",
                "dept": "MUNICIPAL",
                "severity": SeverityLevel.LOW,
                "severity_score": 30,
                "priority_score": 35,
                "priority_level": PriorityLevel.LOW,
                "status": IssueStatus.RESOLVED,
                "report_count": 1,
                "img": "https://images.unsplash.com/photo-1517649763962-0c623266ddc0?w=800&auto=format&fit=crop&q=80",
                "after_img": "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&auto=format&fit=crop&q=80",
                "desc": "Shattered tempered glass panel and collapsed metal bench requiring replacement.",
                "days_ago": 6
            },
            {
                "number": "INC-2608-110",
                "title": "Severe Trench Subsidence on Hill Road",
                "cat": "damaged_road",
                "lat": 19.0520,
                "lng": 72.8250,
                "address": "Hill Road, Bandra West, Mumbai 400050",
                "locality": "Bandra West",
                "ward": "Ward H-West",
                "dept": "ROADS",
                "severity": SeverityLevel.HIGH,
                "severity_score": 75,
                "priority_score": 79,
                "priority_level": PriorityLevel.HIGH,
                "status": IssueStatus.SUBMITTED,
                "report_count": 2,
                "img": "https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800&auto=format&fit=crop&q=80",
                "desc": "Utility excavation settlement causing 4-meter depression in the asphalt surface.",
                "days_ago": 1
            }
        ]

        now = datetime.now(timezone.utc)

        for inc_item in seed_incidents_data:
            cat = cats_dict[inc_item["cat"]]
            dept = depts_dict[inc_item["dept"]]
            created_dt = now - timedelta(days=inc_item["days_ago"], hours=random.randint(1, 10))

            incident = Incident(
                incident_number=inc_item["number"],
                category_id=cat.id,
                title=inc_item["title"],
                description=inc_item["desc"],
                canonical_lat=inc_item["lat"],
                canonical_lng=inc_item["lng"],
                address=inc_item["address"],
                locality=inc_item["locality"],
                ward=inc_item["ward"],
                severity=inc_item["severity"].value,
                severity_score=inc_item["severity_score"],
                priority_score=inc_item["priority_score"],
                priority_level=inc_item["priority_level"].value,
                status=inc_item["status"].value,
                department_id=dept.id,
                assigned_officer_id=authority_user.id if inc_item["status"] in [IssueStatus.ASSIGNED, IssueStatus.IN_PROGRESS, IssueStatus.VERIFICATION_PENDING, IssueStatus.RESOLVED, IssueStatus.CLOSED] else None,
                report_count=inc_item["report_count"],
                upvote_count=inc_item["report_count"] * 3 + random.randint(1, 8),
                resolution_verified=(inc_item["status"] in [IssueStatus.CLOSED, IssueStatus.RESOLVED]),
                created_at=created_dt,
                updated_at=created_dt + timedelta(hours=2),
                resolved_at=created_dt + timedelta(hours=24) if inc_item["status"] in [IssueStatus.CLOSED, IssueStatus.RESOLVED] else None
            )
            db.add(incident)
            db.flush()

            # Canonical report image
            rep_img = ReportImage(
                incident_id=incident.id,
                image_url=inc_item["img"],
                is_canonical=True,
                created_at=created_dt
            )
            db.add(rep_img)

            # Create primary report
            rep_1 = Report(
                report_number=f"REP-{incident.incident_number.split('-')[-1]}-01",
                user_id=citizen_user.id,
                incident_id=incident.id,
                category_id=cat.id,
                title=incident.title,
                description=incident.description,
                lat=incident.canonical_lat,
                lng=incident.canonical_lng,
                address=incident.address,
                locality=incident.locality,
                ward=incident.ward,
                status=incident.status,
                is_duplicate=False,
                created_at=created_dt
            )
            db.add(rep_1)
            db.flush()
            rep_img.report_id = rep_1.id

            # Add AI analysis record
            ai_rec = AIAnalysis(
                report_id=rep_1.id,
                detected_category=cat.name,
                confidence=0.94,
                severity_level=incident.severity,
                severity_score=incident.severity_score,
                detected_objects_json='[{"box_2d": [300, 200, 700, 800], "label": "' + cat.name + '", "confidence": 0.94}]',
                damage_indicators_json='["High hazard potential", "Corridor obstruction", "Verified by civic vision engine"]',
                explanation=f"AI detected {cat.name} with 94% confidence. Immediate repair recommended.",
                provider="mock",
                created_at=created_dt
            )
            db.add(ai_rec)

            # Add duplicate citizen reports if report_count > 1
            for dup_idx in range(2, inc_item["report_count"] + 1):
                # slight geographic jitter
                lat_offset = (random.random() - 0.5) * 0.0004
                lng_offset = (random.random() - 0.5) * 0.0004
                dup_dt = created_dt + timedelta(hours=dup_idx * 3)

                dup_rep = Report(
                    report_number=f"REP-{incident.incident_number.split('-')[-1]}-0{dup_idx}",
                    user_id=citizen_user_2.id,
                    incident_id=incident.id,
                    category_id=cat.id,
                    title=f"Duplicate Report: {incident.title}",
                    description=f"Citizen confirmation of existing {cat.name.lower()} at {incident.locality}.",
                    lat=incident.canonical_lat + lat_offset,
                    lng=incident.canonical_lng + lng_offset,
                    address=incident.address,
                    locality=incident.locality,
                    ward=incident.ward,
                    status=incident.status,
                    is_duplicate=True,
                    duplicate_similarity=0.88,
                    duplicate_of_incident_id=incident.id,
                    created_at=dup_dt
                )
                db.add(dup_rep)
                db.flush()

                dup_img = ReportImage(
                    report_id=dup_rep.id,
                    incident_id=incident.id,
                    image_url=inc_item["img"],
                    is_canonical=False,
                    created_at=dup_dt
                )
                db.add(dup_img)

            # Status history progression
            sh1 = StatusHistory(
                incident_id=incident.id,
                report_id=rep_1.id,
                from_status=None,
                to_status=IssueStatus.SUBMITTED.value,
                changed_by_id=citizen_user.id,
                note="Issue submitted by citizen via mobile reporting wizard.",
                created_at=created_dt
            )
            db.add(sh1)

            if incident.status in [IssueStatus.UNDER_REVIEW.value, IssueStatus.ASSIGNED.value, IssueStatus.IN_PROGRESS.value, IssueStatus.VERIFICATION_PENDING.value, IssueStatus.RESOLVED.value, IssueStatus.CLOSED.value]:
                sh2 = StatusHistory(
                    incident_id=incident.id,
                    from_status=IssueStatus.SUBMITTED.value,
                    to_status=IssueStatus.ASSIGNED.value,
                    changed_by_id=authority_user.id,
                    note=f"Assigned to {dept.name} response unit.",
                    created_at=created_dt + timedelta(hours=2)
                )
                db.add(sh2)

            if incident.status in [IssueStatus.IN_PROGRESS.value, IssueStatus.VERIFICATION_PENDING.value, IssueStatus.RESOLVED.value, IssueStatus.CLOSED.value]:
                sh3 = StatusHistory(
                    incident_id=incident.id,
                    from_status=IssueStatus.ASSIGNED.value,
                    to_status=IssueStatus.IN_PROGRESS.value,
                    changed_by_id=authority_user.id,
                    note="Repair crew deployed to site with equipment.",
                    created_at=created_dt + timedelta(hours=6)
                )
                db.add(sh3)

            # If after image exists, add resolution and AI verification
            if "after_img" in inc_item:
                res_img = ResolutionImage(
                    incident_id=incident.id,
                    image_url=inc_item["after_img"],
                    uploaded_by_id=authority_user.id,
                    notes="Restoration completed. Surface cured and traffic resumed.",
                    created_at=created_dt + timedelta(hours=18)
                )
                db.add(res_img)
                db.flush()

                ai_ver = AIVerification(
                    incident_id=incident.id,
                    resolution_image_id=res_img.id,
                    verification_status=VerificationStatus.VERIFIED.value,
                    confidence=0.96,
                    similarity_score=0.92,
                    explanation=f"Computer vision comparative analysis confirms complete restoration of {cat.name}. Surface uniformity: 95.8%.",
                    provider="mock",
                    verified_by_id=authority_user.id,
                    created_at=created_dt + timedelta(hours=19)
                )
                db.add(ai_ver)

                sh4 = StatusHistory(
                    incident_id=incident.id,
                    from_status=IssueStatus.IN_PROGRESS.value,
                    to_status=incident.status,
                    changed_by_id=authority_user.id,
                    note="Resolution photo submitted and verified by CivicFix AI vision engine.",
                    created_at=created_dt + timedelta(hours=20)
                )
                db.add(sh4)

            # Add internal note
            note = Note(
                incident_id=incident.id,
                user_id=authority_user.id,
                content=f"Priority triage completed. Dispatch team dispatched with job card #{incident.incident_number}.",
                is_internal=True,
                created_at=created_dt + timedelta(hours=3)
            )
            db.add(note)

        # 5. Citizen In-App Notifications
        notif1 = Notification(
            user_id=citizen_user.id,
            title="Work In Progress on Pothole Report",
            message="Roads & Infrastructure department has commenced repair on Linking Road (INC-2608-101).",
            type="status_change",
            is_read=False,
            created_at=now - timedelta(hours=5)
        )
        notif2 = Notification(
            user_id=citizen_user.id,
            title="Issue Resolved: Fallen Tree Cleared",
            message="Madam Cama Road obstruction has been resolved and verified by CivicFix AI.",
            type="resolution_verified",
            is_read=True,
            created_at=now - timedelta(days=1)
        )
        db.add_all([notif1, notif2])

        db.commit()
        print("Database successfully seeded with 10+ incidents, 25+ reports, departments, and demo accounts.")
    except Exception as e:
        db.rollback()
        print(f"Error seeding database: {e}")
        raise
    finally:
        db.close()

if __name__ == "__main__":
    seed_database()
