# CivicFix System Architecture

CivicFix is an AI-powered civic intelligence and issue-resolution platform designed to bridge the gap between citizen reporting and municipal maintenance workflows.

---

## High-Level Data Flow

```
+----------------+      1. Upload Photo      +--------------------------+
|    Citizen     | ------------------------> | CivicFix Reporting Hub   |
| (Mobile/Web)   | <------------------------ | (AI Vision + Confidence) |
+----------------+      2. AI Diagnosis      +--------------------------+
        |                                                 |
        | 3. Pick Location + Duplicates                   |
        v                                                 v
+---------------------------------------------------------------+
|                      CivicFix Core API                         |
|  - Severity Engine (0-100 hazard rating)                      |
|  - Priority Engine (aging + citizen volume + traffic risk)    |
|  - Spatial Duplicate Clustering (Haversine/PostGIS)           |
|  - Automated Department Routing (Roads, Water, Waste, etc.)   |
+---------------------------------------------------------------+
        |                                                 |
        | 4. Canonical Incident                           | 5. Notification
        v                                                 v
+--------------------------+                     +------------------+
| Authority Command Center |                     | Citizen Tracking |
| (Triage, Map, Workloads) |                     | (Live Timeline)  |
+--------------------------+                     +------------------+
        |
        | 6. Upload Resolution Photo (After Image)
        v
+---------------------------------------------------------------+
| AI Resolution Verification Engine                             |
| (Before vs After Computer Vision Comparative Analysis)         |
+---------------------------------------------------------------+
        |
        | 7. Verified Closure
        v
+--------------------------+
| Analytics & Hotspots Hub |
+--------------------------+
```

---

## 1. Separation of Concerns: Report vs Incident

A fundamental architectural distinction in CivicFix is the decoupling of **Citizen Submissions (Reports)** from the **Underlying Civic Problems (Incidents)**:

- **Report (`Report`)**: A citizen's submission representing their observation, personal testimony, location timestamp, and uploaded image.
- **Incident (`Incident`)**: The canonical municipal civic problem entity managed by municipal authorities.

When 15 citizens report the same crater pothole on Linking Road:
- The database stores **15 Reports** linked to **1 Canonical Incident**.
- The canonical incident aggregates citizen volume, inflating its **Priority Score**, moving it to the top of the authority triage queue.
- When the incident status changes or repair photos are uploaded, **all 15 reporting citizens** receive synchronized real-time notifications.

---

## 2. Severity & Priority Engines

### Severity Engine
The severity engine computes a deterministic 0–100 score based on:
1. **Category Base Risk**: Pothole (0.85), Open Drain (0.95), Fallen Tree (0.88), Garbage (0.50).
2. **AI Confidence & Scale Multiplier**: Damage cavity dimensions (`small`, `medium`, `large`, `critical`).
3. **Corridor Sensitivity**: High-traffic transit corridors vs residential alleys.

### Priority Engine
Priority dictates triage urgency:
$$\text{Priority} = (\text{Severity} \times 0.50) + \text{Aging Factor} + \text{Citizen Volume Impact} + \text{Arterial Bonus}$$

---

## 3. Spatial Duplicate Detection

Spatial duplicate detection checks a 200m radius around new submissions using Haversine trigonometric distance and category normalization:
$$\text{Similarity} = (0.60 \times \text{Distance Score}) + (0.40 \times \text{Category Match})$$

If similarity $\ge 0.40$, candidate duplicates are presented in the wizard, allowing citizens to either **Join Existing Incident** or **Submit as Independent Issue**.

---

## 4. Frontend Component Hierarchy

- **Next.js App Router**:
  - `/(public)`: Landing page, civic map radar, demo auth.
  - `/dashboard`: Citizen summary, recent submissions, status badges.
  - `/report`: 5-step guided wizard (Image -> AI Analysis -> Map Location -> Duplicates -> Submit).
  - `/reports/[id]`: Citizen live tracking timeline and before/after verification evidence.
  - `/authority`: Operations KPI metrics, AI priority queue, hotspot list.
  - `/authority/incidents`: Filterable, searchable, sortable incident table.
  - `/authority/incidents/[id]`: Deep investigation, officer assignment, status lifecycle, after-photo upload, and AI verification trigger.
  - `/authority/analytics`: Recharts visualizations of resolution rates, turnaround times, and spatial clusters.
