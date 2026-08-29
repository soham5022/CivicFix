# CivicFix Local Setup & Quickstart Guide

CivicFix is designed to work immediately out of the box with zero mandatory external API keys or database installations.

---

## Quickstart (Development Mode)

### 1. Prerequisites
- Python 3.10+
- Node.js 18+ and npm

### 2. Backend Setup
```bash
# Navigate to backend
cd backend

# Install dependencies
pip install -r requirements.txt

# Run seed script (generates 30+ reports, 15+ incidents, departments & demo logins)
python -m app.db.seed

# Start FastAPI server
uvicorn main:app --reload --port 8000
```
Backend API will be accessible at: `http://localhost:8000`
OpenAPI Documentation: `http://localhost:8000/api/v1/docs`

---

### 3. Frontend Setup
```bash
# Navigate to frontend
cd ../frontend

# Install dependencies
npm install

# Start Next.js development server
npm run dev
```
Frontend web application will be accessible at: `http://localhost:3000`

---

## Demo Accounts (1-Click Logins Available on UI)

| Role | Email | Password | Persona & Scope |
| :--- | :--- | :--- | :--- |
| **Citizen** | `citizen@civicfix.org` | `demo123` | Aarav Sharma (Submit & track civic reports) |
| **Authority Officer** | `authority@civicfix.org` | `demo123` | Officer Deshmukh (Triage, assign & verify resolution) |
| **Administrator** | `admin@civicfix.org` | `demo123` | Commissioner Kulkarni (Full system & analytics) |

---

## Running Backend Automated Tests
```bash
cd backend
pytest
```
