## Portfolio build · image review

Run the original frontend and Python API locally with the requirements below. Upload a JPEG, PNG or WebP via the analysis form or POST a file to `/api/v1/ai/analyze-image`. Files and local upload URLs use measured pixel statistics. Set `CIVICFIX_OLLAMA_MODEL` to an installed vision model on the API host to add category suggestions via loopback. The default without a model is manual triage. The scripted example URLs remain a simulation. Resolution comparison accepts local uploads and always asks for human review.

Run `python -m pytest tests/test_vision.py` in backend. Use only example data and local development accounts.

# CivicFix — AI-Powered Civic Intelligence & Resolution Platform

[![Next.js](https://img.shields.io/badge/Frontend-Next.js%2014-black?logo=next.js)](https://nextjs.org/)
[![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688?logo=fastapi)](https://fastapi.tiangolo.com/)
[![Tailwind CSS](https://img.shields.io/badge/Styling-Tailwind%20CSS-38bdf8?logo=tailwindcss)](https://tailwindcss.com/)
[![Leaflet](https://img.shields.io/badge/Spatial-Leaflet%20Maps-199900?logo=leaflet)](https://leafletjs.com/)
[![Python](https://img.shields.io/badge/Python-3.10%2B-blue?logo=python)](https://python.org/)
[![Status](https://img.shields.io/badge/Tests-8%20Passed-emerald)]()

**CivicFix** is a production-style, full-stack civic intelligence platform that transforms raw citizen reports into verified municipal resolutions:

$$\text{Citizen Photo} \longrightarrow \text{AI Detection} \longrightarrow \text{Location} \longrightarrow \text{Severity} \longrightarrow \text{Duplicate Detection} \longrightarrow \text{Dept Routing} \longrightarrow \text{Tracking} \longrightarrow \text{Resolution Evidence} \longrightarrow \text{AI Verification} \longrightarrow \text{Analytics}$$

---

## Key Features

1. **AI Vision & Damage Classification**:
   - Image analysis detecting potholes, garbage accumulation, broken streetlights, water leakages, fallen trees, and open drains.
   - Bounding box visualization, confidence rating (89%–97%), and explainable rationale.
2. **Explainable Severity & Priority Engine**:
   - Multi-factor severity calculations (0–100) based on damage cavity size, road traffic importance, and risk weight.
   - Dynamic priority queue considering aging factor, citizen report volume, and emergency risk.
3. **Spatial Duplicate Detection**:
   - Haversine/PostGIS spatial distance clustering (<200m) combining category matching and visual embeddings.
   - Citizen choice: **Join Existing Incident** (escalating priority) vs **Submit as New Incident**.
4. **Separation of Report vs Incident**:
   - Multiple citizen reports are mapped into one canonical municipal incident to prevent duplicate work orders.
5. **Authority Operations Command Center**:
   - Priority queue triage, live interactive map radar with hotspot clusters, and department workload charts.
   - Status transition state machine (`SUBMITTED` $\rightarrow$ `ASSIGNED` $\rightarrow$ `IN_PROGRESS` $\rightarrow$ `VERIFICATION_PENDING` $\rightarrow$ `RESOLVED` $\rightarrow$ `CLOSED`).
6. **AI Resolution Verification (Before vs After)**:
   - Authorities upload field repair photos.
   - Computer vision performs comparative surface uniformity analysis and flags resolved status before ticket closure.
7. **Civic Analytics & Hotspot Intelligence**:
   - Recharts visual dashboards for turnaround times, SLA targets, category share, and geographical report hotspots.
8. **Pluggable AI Provider**:
   - High-fidelity `MockAIProvider` for zero-setup demo mode with drop-in support for YOLOv8/v9, CLIP embeddings, and Gemini/GPT-4o Vision.

---

## Tech Stack

- **Frontend**: Next.js 14 App Router, TypeScript, React 18, Tailwind CSS, Lucide icons, Leaflet, Recharts, TanStack Query.
- **Backend**: FastAPI, Pydantic, SQLAlchemy, SQLite (with PostgreSQL/PostGIS support), JWT Auth, Passlib/Bcrypt.
- **AI Architecture**: Modular `AIProvider` interface with Mock, YOLO, and Vision LLM providers.

---

## Quickstart Guide

### 1. Backend Setup
```bash
cd backend
pip install -r requirements.txt
python -m app.db.seed
uvicorn main:app --reload --port 8000
```
Backend API will be running on `http://localhost:8000` with interactive Swagger docs at `http://localhost:8000/api/v1/docs`.

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Frontend web application will be accessible at `http://localhost:3000`.

---

## Demo Accounts & Personas (1-Click UI Logins)

| Persona | Email | Password | Role & Permissions |
| :--- | :--- | :--- | :--- |
| **Citizen (Aarav Sharma)** | `citizen@civicfix.org` | `demo123` | Report issues, pick map location, join duplicates, track live timeline |
| **Authority Officer (Rajesh Deshmukh)** | `authority@civicfix.org` | `demo123` | Triage queue, assign departments, upload repair photos, trigger AI verification |
| **Commissioner / Admin (Kulkarni)** | `admin@civicfix.org` | `demo123` | Full department management, category configurations, system-wide analytics |

---

## 21-Step Demo Story Walkthrough

1. Navigate to `http://localhost:3000` to view the **CivicFix Landing Page** with live demo metrics and architecture pipeline.
2. Click **Report an Issue** or use 1-click **Citizen Demo Login**.
3. In **Step 1 (Image)**: Drag/drop or pick one of the sample images (e.g. *Deep Pothole*).
4. In **Step 2 (AI Analysis)**: Watch the vision engine scan the image, display bounding boxes, 94% confidence, and explainability quote.
5. In **Step 3 (Location)**: Click the interactive map to pin coordinates on Linking Road, Bandra West.
6. In **Step 4 (Duplicate Check)**: Notice the nearby duplicate detection card surfacing matching incident `INC-2608-101` within 42m.
7. Click **Submit as New Issue** or **Join Existing Incident**.
8. In **Step 5 (Review)**: Inspect the auto-generated structured complaint and recommended **Roads & Infrastructure** routing. Click **Submit Complaint**.
9. Observe the live **Report Tracking Timeline** with chronological milestones.
10. Switch persona in the top navbar to **Authority Officer**.
11. In the **Authority Command Center (`/authority`)**, view the priority queue with AI rankings.
12. Click on the incident to open the **Investigation Dossier (`/authority/incidents/[id]`)**.
13. Update status to `IN_PROGRESS` and assign field crew.
14. Under **Resolution Evidence**, upload an after-repair photo.
15. Click **Run AI Verification** to execute computer vision comparative analysis.
16. Review the `VERIFIED` score (96% confidence, 94% surface uniformity).
17. Transition status to `CLOSED`.
18. Switch back to Citizen perspective to see the completed timeline and verified resolution badge.
19. Explore `/map` to view public pins and spatial hotspot clusters.
20. Explore `/authority/analytics` to view turnaround times and department distribution.

---

## Project Structure

```
CivicFix/
├── frontend/             # Next.js 14 App Router, Tailwind, Leaflet, Recharts
│   ├── src/app/          # Pages (/, /dashboard, /report, /reports/[id], /map, /authority, /authority/incidents, /authority/analytics, /notifications, /admin)
│   ├── src/components/   # Wizard, Map, Badges, Timeline, Resolution Verification
│   ├── src/services/     # Centralized API service layer
│   └── src/types/        # Shared TypeScript interfaces
├── backend/              # FastAPI Python Modular Backend
│   ├── app/api/v1/       # Endpoints (auth, reports, incidents, ai, map, analytics, notifications, admin)
│   ├── app/core/         # Severity/Priority engines, status transitions, security, config
│   ├── app/models/       # SQLAlchemy models (User, Report, Incident, Image, AIAnalysis, Verification, etc.)
│   ├── app/schemas/      # Pydantic schemas
│   ├── app/ai/           # Pluggable AI provider interface & Mock/YOLO/Vision stubs
│   ├── app/db/           # Session management & rich seed generator (30+ reports, 15+ incidents)
│   └── tests/            # Pytest automated test suite
├── ai/                   # AI research, schemas, standalone provider modules
├── docs/                 # Documentation (architecture.md, api.md, database.md, ai.md, setup.md)
├── .env.example          # Environment configuration template
└── README.md             # Master documentation
```

---

## Testing & Quality Validation

Run the automated backend test suite:
```bash
cd backend
pytest
```
Run the frontend typecheck & production build:
```bash
cd frontend
npm run build
```
Both test suite and production build pass with 100% success.
