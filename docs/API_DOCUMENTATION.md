# API_DOCUMENTATION.md — LearnPilot API Reference

All backend endpoints are served under `/api/v1`. Interactive Swagger UI is accessible at `http://localhost:8000/docs`.

---

## 1. Authentication (`/api/v1/auth`)

### `POST /api/v1/auth/register`
- **Request Body**: `{ "email": "user@example.com", "password": "secretpassword", "full_name": "User Name" }`
- **Response**: `{ "access_token": "jwt_token...", "token_type": "bearer", "user_id": "...", "email": "...", "full_name": "..." }`

### `POST /api/v1/auth/login`
- **Request Body**: `{ "email": "aarav@learnpilot.io", "password": "demo1234" }`
- **Response**: Bearer JWT token response.

---

## 2. Learner Profile & Goals (`/api/v1/profile`, `/api/v1/goals`)

### `GET /api/v1/profile/me`
Returns current user's profile metadata including target role, deadline, weekly hours commitment, and known/weak skills.

### `POST /api/v1/goals/analyze`
- **Query Parameter**: `goal_title` (e.g. "AI/ML Engineer")
- **Response**: Decomposed required skills and estimated hours.

---

## 3. Skills & Skill Graph (`/api/v1/skills`)

### `GET /api/v1/skills/`
Returns all skills in master taxonomy.

### `GET /api/v1/skills/graph`
Returns NetworkX DAG export format containing nodes (with user mastery level & status) and prerequisite directed edges (`source` -> `target`).

---

## 4. Diagnostic Assessment & BKT (`/api/v1/assessments`)

### `POST /api/v1/assessments/submit`
- **Request Body**:
```json
{
  "assessment_id": "assessment_uuid",
  "perceived_confidence": 0.90,
  "answers": {
    "question_id_1": "User Selected Answer"
  }
}
```
- **Response**:
  - `score`: Actual test score (0.0 - 1.0)
  - `passed`: Boolean
  - `confidence_gap`: `perceived_confidence - score`
  - `warning`: Overconfidence / Underestimation warning text
  - `bkt_updated_mastery`: Updated $P(K)$ value
  - `reroute_triggered`: Boolean indicating if prerequisite lesson was inserted into GPS roadmap.

---

## 5. What-If Simulator (`/api/v1/simulator`)

### `POST /api/v1/simulator/simulate`
- **Request Body**:
```json
{
  "weekly_study_hours": 12.0,
  "target_deadline_months": 6.0,
  "difficulty_preference": "Balanced",
  "skipped_skill_ids": []
}
```
- **Response**: Recalculated completion week estimate, projected readiness %, time saved in weeks, and readiness delta %.

---

## 6. AI Engine & Tutor (`/api/v1/ai`)

### `POST /api/v1/ai/onboarding-interview`
Extracts raw prompt text into structured JSON onboarding targets.

### `POST /api/v1/ai/tutor`
Context-aware AI tutor answering queries using learner's active skill twin and roadmap context.

### `POST /api/v1/ai/skip-or-learn`
Evaluates immediate vs downstream impact of skipping a topic, returning sub-topics to learn vs skip.
