# Walkthrough — CivicFix: AI-Powered Civic Intelligence Platform

**CivicFix** has been built as a full-stack, production-style AI civic intelligence and issue-resolution platform.

It transforms citizen reports through an explainable, automated lifecycle:

$$\textbf{Citizen Photo} \longrightarrow \textbf{AI Detection} \longrightarrow \textbf{Location} \longrightarrow \textbf{Severity} \longrightarrow \textbf{Duplicate Radar} \longrightarrow \textbf{Dept Routing} \longrightarrow \textbf{Live Tracking} \longrightarrow \textbf{Resolution Evidence} \longrightarrow \textbf{AI Verification} \longrightarrow \textbf{Analytics}$$

---

## 1. What Was Built

### Backend Architecture (`/backend`)
- **FastAPI Modular Core**: Versioned REST API under `/api/v1` with Pydantic v2 schemas and JWT security.
- **Explainable Severity & Priority Engines**:
  - `SeverityEngine`: Multi-factor hazard evaluation ($0-100$) based on damage size, transit risk, and category risk weights.
  - `PriorityEngine`: Dynamic priority ranking based on severity + aging factor ($+1.5\text{ pts}/24\text{h}$) + citizen report volume.
  - `RoutingEngine`: Automated routing to municipal departments (Roads, Sanitation, Electrical, Water, Horticulture, Traffic).
- **Spatial Duplicate Detection**: Haversine distance (<200m) + Category Match + visual similarity scoring.
- **Incident vs Report Decoupling**: Multiple citizen reports link to 1 canonical incident.
- **Database & Seeding**: SQLAlchemy models with SQLite/PostgreSQL/PostGIS compatibility, seeded with 10+ incidents, 25+ reports, departments, before/after evidence photos, and demo accounts.
- **Automated Test Suite**: 8 automated tests passing with `pytest`.

### Frontend Experience (`/frontend`)
- **Next.js 14 (App Router) & TypeScript**: Modern civic-tech aesthetic, responsive glassmorphism, and dark theme.
- **5-Step Report Wizard (`/report`)**:
  1. *Image Upload*: Drag-drop, file picker, and 5 instant demo sample images.
  2. *AI Analysis*: Laser scan animation, bounding boxes overlay, 94% confidence, damage indicators, and explainability quote.
  3. *Location Geocoding*: Interactive Leaflet map picker, GPS locator, address reverse lookup.
  4. *Smart Duplicate Detection*: Real-time radar displaying nearby active incidents with similarity %, allowing citizens to **Join Existing Incident** or **Submit as New**.
  5. *Review & Submit*: AI-generated structured complaint description and department routing confirmation.
- **Citizen Dashboard (`/dashboard`)**: KPI summaries, recent reports list, and live status badges.
- **Report Tracking Dossier (`/reports/[id]`)**: Full chronological audit trail, linked canonical incident, and resolution evidence.
- **Civic Map (`/map`)**: Dark Leaflet map, severity colored pins, hotspot overlays, and split-view filtering.
- **Authority Command Center (`/authority`)**:
  - Live KPI metrics (Active, Critical, Unassigned, Turnaround Time).
  - Priority Queue ranked by AI priority scores.
  - Live hotspot map & workload distribution.
- **Incident Investigation Hub (`/authority/incidents/[id]`)**:
  - Linked citizen reports inspection.
  - Status lifecycle transitions (`SUBMITTED` $\rightarrow$ `ASSIGNED` $\rightarrow$ `IN_PROGRESS` $\rightarrow$ `VERIFICATION_PENDING` $\rightarrow$ `RESOLVED` $\rightarrow$ `CLOSED`).
  - Department reassignment and internal officer notes.
  - Field Resolution Evidence uploader (after-photo).
  - **AI Resolution Verification Trigger**: Before vs After visual comparative analysis with surface uniformity score.
- **Civic Analytics & Trends (`/authority/analytics`)**: Recharts graphs for 7-day daily submissions, category turnaround times vs SLA targets, department distribution donut, and hotspot list.
- **In-App Notifications Hub (`/notifications`)**: Live updates for report milestones and verified resolutions.

### Pluggable AI Module (`/ai` and `/backend/app/ai`)
- `AIProvider` abstract interface.
- `MockAIProvider`: High-fidelity simulation with bounding box coordinates, explainable rationale, and comparative resolution verification.
- Drop-in reference templates for `YOLOProvider` (YOLOv8/v9) and `VisionAIProvider` (Gemini/GPT-4o Vision).

---

## 2. Demo Credentials & Quick Logins

The application features **1-click demo logins** directly on the UI:

| Persona | Email | Password | Role & Scope |
| :--- | :--- | :--- | :--- |
| **Citizen** | `citizen@civicfix.org` | `demo123` | Aarav Sharma (Submit complaints & track progress) |
| **Authority Officer** | `authority@civicfix.org` | `demo123` | Officer Rajesh Deshmukh (Triage, dispatch & verify resolution) |
| **Commissioner / Admin** | `admin@civicfix.org` | `demo123` | Executive Commissioner Kulkarni (Full system governance) |

---

## 3. Verification & Test Results

### Backend Automated Tests
```
============================= test session starts =============================
collected 8 items

tests\test_api.py ........                                               [100%]

======================= 8 passed in 1.09s ========================
```

### Next.js Production Build Validation
```
Route (app)                              Size     First Load JS
┌ ○ /                                    5.04 kB         103 kB
├ ○ /admin                               4.19 kB        91.7 kB
├ ○ /authority                           6.4 kB          146 kB
├ ○ /authority/analytics                 110 kB          197 kB
├ ○ /authority/incidents                 4.27 kB         102 kB
├ ƒ /authority/incidents/[id]            5.79 kB         157 kB
├ ○ /dashboard                           5.65 kB         109 kB
├ ○ /login                               4.04 kB         102 kB
├ ○ /map                                 5.74 kB         146 kB
├ ○ /notifications                       3.1 kB          106 kB
├ ○ /register                            3.49 kB         101 kB
├ ○ /report                              14.3 kB         144 kB
└ ƒ /reports/[id]                        3.08 kB         112 kB
+ First Load JS shared by all            87.6 kB

✓ Compiled successfully (14/14 static and dynamic routes compiled with zero errors)
```

---

## 4. How to Run Locally

### Start Backend (Port 8000)
```bash
cd backend
python -m uvicorn main:app --host 0.0.0.0 --port 8000
```

### Start Frontend (Port 3000)
```bash
cd frontend
npm run dev
```

Visit:
- **Frontend App**: [http://localhost:3000](http://localhost:3000)
- **FastAPI OpenAPI Swagger**: [http://localhost:8000/api/v1/docs](http://localhost:8000/api/v1/docs)
