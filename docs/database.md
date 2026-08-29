# CivicFix Database Schema & Entity Relationships

CivicFix uses SQLAlchemy with PostgreSQL/PostGIS in production and automatic SQLite fallback for zero-dependency local development.

---

## Entity Relationship Overview

```
+------------------+             +-----------------------+
|      users       | <---+       |      departments      |
+------------------+     |       +-----------------------+
| id (PK, UUID)    |     |       | id (PK, UUID)         |
| email            |     |       | name, code            |
| hashed_password  |     |       | contact_email         |
| full_name, role  |     |       +-----------------------+
| department_id(FK)+-----+                   |
+------------------+                         | 1:N
        |                                    v
        | 1:N                        +-----------------------+
        |                            |       incidents       |
        v                            +-----------------------+
+------------------+                 | id (PK, UUID)         |
|     reports      | --------------> | incident_number       |
+------------------+                 | category_id (FK)      |
| id (PK, UUID)    |                 | canonical_lat, lng    |
| report_number    |                 | address, locality     |
| user_id (FK)     |                 | severity_score        |
| incident_id (FK) |                 | priority_score        |
| category_id (FK) |                 | status, department_id |
| lat, lng         |                 +-----------------------+
| address          |                             |
| is_duplicate     |                             | 1:N
+------------------+                             v
        |                            +-----------------------+
        | 1:1                        |   ai_verifications    |
        v                            +-----------------------+
+------------------+                 | id (PK, UUID)         |
|   ai_analyses    |                 | incident_id (FK)      |
+------------------+                 | resolution_image_id   |
| id (PK, UUID)    |                 | verification_status   |
| report_id (FK)   |                 | confidence            |
| confidence       |                 | similarity_score      |
| severity_score   |                 | explanation           |
| detections_json  |                 +-----------------------+
+------------------+
```

---

## Key Tables

### `incidents`
Canonical civic problem entity.
- `id` (VARCHAR(36), PK): UUID.
- `incident_number` (VARCHAR(50), Unique, Indexed): e.g. `INC-2608-101`.
- `category_id` (VARCHAR(36), FK -> `issue_categories.id`).
- `canonical_lat`, `canonical_lng` (FLOAT, Indexed): Centroid coordinates.
- `address`, `locality`, `ward`, `landmark` (VARCHAR).
- `severity` (VARCHAR): `CRITICAL`, `HIGH`, `MEDIUM`, `LOW`.
- `severity_score` (INTEGER): 0–100 calculated from AI factors.
- `priority_score` (INTEGER, Indexed): 0–100 dynamic priority ranking.
- `status` (VARCHAR, Indexed): `SUBMITTED`, `ASSIGNED`, `IN_PROGRESS`, `VERIFICATION_PENDING`, `RESOLVED`, `CLOSED`.
- `department_id` (VARCHAR(36), FK -> `departments.id`).
- `report_count` (INTEGER): Number of linked citizen reports.
- `resolution_verified` (BOOLEAN): Confirmed by AI computer vision.

### `reports`
Citizen submissions.
- `id` (VARCHAR(36), PK): UUID.
- `report_number` (VARCHAR(50), Unique): e.g. `REP-2608-101-01`.
- `user_id` (VARCHAR(36), FK -> `users.id`).
- `incident_id` (VARCHAR(36), FK -> `incidents.id`).
- `category_id` (VARCHAR(36), FK -> `issue_categories.id`).
- `lat`, `lng` (FLOAT): User's reported GPS coordinates.
- `is_duplicate` (BOOLEAN): Linked to an existing canonical incident.

### `ai_analyses`
Computer vision diagnosis snapshot for reports.
- `id` (VARCHAR(36), PK).
- `report_id` (VARCHAR(36), FK, Unique).
- `detected_category` (VARCHAR).
- `confidence` (FLOAT): 0.0 to 1.0.
- `detected_objects_json` (TEXT): Normalized bounding box list `[ymin, xmin, ymax, xmax]`.
- `damage_indicators_json` (TEXT): Visual damage feature tags.
- `explanation` (TEXT): Explainability rationale.

### `ai_verifications`
Resolution evidence comparison.
- `id` (VARCHAR(36), PK).
- `incident_id` (VARCHAR(36), FK).
- `resolution_image_id` (VARCHAR(36), FK).
- `verification_status` (VARCHAR): `VERIFIED`, `LIKELY_RESOLVED`, `UNCERTAIN`, `NOT_RESOLVED`.
- `confidence` (FLOAT): Verification certainty.
- `similarity_score` (FLOAT): Surface uniformity score.
