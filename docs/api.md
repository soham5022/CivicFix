# CivicFix REST API Reference

Base API Prefix: `/api/v1`

---

## 1. Authentication

### `POST /auth/login`
Authenticate user with email and password.
- **Request Body**:
  ```json
  {
    "email": "citizen@civicfix.org",
    "password": "demo123"
  }
  ```
- **Response** (200 OK):
  ```json
  {
    "access_token": "eyJhbGciOi...",
    "token_type": "bearer",
    "user": {
      "id": "uuid",
      "email": "citizen@civicfix.org",
      "full_name": "Aarav Sharma",
      "role": "CITIZEN"
    }
  }
  ```

### `POST /auth/register`
Register new citizen account.
- **Request Body**: `RegisterRequest`

### `GET /auth/me`
Retrieve profile of currently authenticated user.

---

## 2. Reports & Duplicates

### `POST /reports/check-duplicates`
Query nearby active incidents within 200m.
- **Request Body**:
  ```json
  {
    "category_code": "pothole",
    "lat": 19.0596,
    "lng": 72.8295
  }
  ```
- **Response**:
  ```json
  {
    "possible_duplicates_found": true,
    "matched_count": 1,
    "duplicates": [
      {
        "incident_id": "demo-inc-101",
        "incident_number": "INC-2608-101",
        "title": "Severe Crater Pothole on Linking Road",
        "distance_meters": 42.5,
        "similarity_score": 0.88
      }
    ]
  }
  ```

### `POST /reports`
Submit a new citizen report.
- **Request Body**:
  ```json
  {
    "category_id": "pothole",
    "title": "Pothole on Linking Road",
    "description": "Large asphalt crater on northbound lane.",
    "lat": 19.0596,
    "lng": 72.8295,
    "address": "Linking Road, Bandra West",
    "image_url": "https://...",
    "join_incident_id": null
  }
  ```

### `GET /reports`
List user reports (or all reports for authority/admin).

### `GET /reports/{id}`
Retrieve report details and linked incident metadata.

---

## 3. Incidents Management (Authority)

### `GET /incidents`
List canonical incidents with multi-filtering and priority sorting.
- **Query Parameters**:
  - `search`: string
  - `category_id`: string
  - `department_id`: string
  - `status`: string
  - `severity`: string
  - `sort_by`: `priority` | `date` | `severity` | `reports`
  - `order`: `asc` | `desc`

### `GET /incidents/{id}`
Retrieve complete incident dossier with linked reports, before/after evidence photos, audit history, and notes.

### `PATCH /incidents/{id}/status`
Transition incident status through lifecycle with validation.
- **Request Body**:
  ```json
  {
    "status": "IN_PROGRESS",
    "note": "Repair crew dispatched to location."
  }
  ```

### `POST /incidents/{id}/assign`
Assign or reassign municipal department and officer.
- **Request Body**:
  ```json
  {
    "department_id": "dept-uuid",
    "note": "Reassigned to emergency response team"
  }
  ```

### `POST /incidents/{id}/resolution`
Upload resolution photo evidence (after-photo) and trigger AI verification.
- **Request Body**:
  ```json
  {
    "after_image_url": "https://...",
    "resolution_notes": "Bitumen patch completed and compacted.",
    "trigger_verification": true
  }
  ```

---

## 4. AI & Vision Endpoints

### `POST /ai/analyze-image`
Submit an image file or URL for category detection, bounding box generation, and explainable severity rating.
- **Response**:
  ```json
  {
    "category": "Pothole",
    "confidence": 0.94,
    "severity": "HIGH",
    "severity_score": 82,
    "detected_objects": [
      {
        "box_2d": [320, 240, 680, 760],
        "label": "Pothole cavity",
        "confidence": 0.94
      }
    ],
    "explanation": "Severe road-surface cavity detected posing vehicular suspension hazard.",
    "provider": "mock"
  }
  ```

### `POST /ai/verify-resolution`
Compare before and after evidence photos to confirm restoration quality.
- **Response**:
  ```json
  {
    "verification_status": "VERIFIED",
    "confidence": 0.96,
    "similarity_score": 0.94,
    "explanation": "Computer vision comparative analysis confirms complete restoration. Surface uniformity score: 94.2%."
  }
  ```

---

## 5. Spatial Maps & Analytics

- `GET /map/issues`: Pin markers for interactive map.
- `GET /map/hotspots`: Spatial clustering data.
- `GET /analytics/overview`: High-level KPIs and department breakdowns.
- `GET /analytics/trends`: 7-day daily submissions vs resolutions.
- `GET /notifications`: Citizen and authority in-app notification alerts.
