# ARCHITECTURE.md — LearnPilot Technical & Systems Architecture

## 1. System Overview

LearnPilot is designed around a modular microservice-capable monorepo architecture. The architecture isolates the frontend client layer, backend API application layer, AI/ML computational engines, data management pipelines, and persistence storage.

```
+-------------------------------------------------------------------------------+
|                             CLIENT LAYER (Next.js 14)                         |
|  - Dashboard / GPS Map    - Skill Twin Visualizer   - Diagnostic Assessment   |
|  - What-If Simulator      - AI Tutor Chat           - Career Readiness View   |
+-------------------------------------------------------------------------------+
                                     |  HTTP REST / WebSockets / JSON API
                                     v
+-------------------------------------------------------------------------------+
|                            API LAYER (FastAPI Backend)                        |
|  - Auth & Profile Controllers      - Assessment Engine Controllers            |
|  - Goal & Roadmap Services          - Skill Twin & Gap Services               |
+-------------------------------------------------------------------------------+
                                     |
               +---------------------+---------------------+
               |                                           |
               v                                           v
+------------------------------------+   +--------------------------------------+
|        AI / ML ENGINE LAYER        |   |       DATA & PERSISTENCE LAYER       |
|  - NetworkX DAG Skill Graph        |   |  - PostgreSQL Database (SQLAlchemy)  |
|  - Bayesian Knowledge Tracing (BKT)|   |  - Vector Store (Qdrant / Local)     |
|  - 6-Factor Hybrid Recommender     |   |  - Curated Skill & Resource Dataset  |
|  - Adaptive Rerouting Engine       |   |                                      |
|  - What-If Simulation Engine       |   |                                      |
+------------------------------------+   +--------------------------------------+
```

---

## 2. Technology Choices & Justification

| Layer | Component | Technology Choice | Rationale |
| :--- | :--- | :--- | :--- |
| **Frontend** | Framework | Next.js 14 (App Router) | Server-side rendering, client component support, rapid routing, production grade. |
| | Styling | Tailwind CSS | Fast utility-first UI development, modern sleek dark/light theme support. |
| | Visualizations | Recharts & React Flow / Canvas | Rendering radar graphs, bar charts, confidence gap visualizers, interactive maps. |
| | Icons | Lucide React | Clean visual hierarchy, startup-grade dashboard aesthetic. |
| **Backend** | Framework | FastAPI (Python 3.11+) | Async high performance, standard OpenAPI auto-documentation, native Pydantic typing. |
| | ORM | SQLAlchemy 2.0 | Standard Python ORM supporting sync/async PostgreSQL & SQLite seamlessly. |
| | Validation | Pydantic v2 | High-speed payload parsing & type enforcement. |
| **AI/ML Engine**| Graph Theory | NetworkX | Directed Acyclic Graph (DAG) for prerequisite relations, topological sorting, dependency checks. |
| | Mastery Model | Bayesian Knowledge Tracing (BKT) | Probabilistic tracking ($P(K)$, $P(T)$, $P(G)$, $P(S)$) updating mastery after assessments. |
| | Recommender | Sentence-Transformers + Custom Scorer | Semantic embedding matching combined with 6 weighted business logic factors. |
| | Vector Store | Qdrant / In-memory cosine fallback | High performance vector similarity search for resources without external costs. |

---

## 3. Database Architecture & Schema ERD Summary

The relational database manages users, skill taxonomies, prerequisite edges, assessments, attempts, student mastery state, roadmaps, and recommendation audit logs.

### Core Tables & Key Entities
- `users`: Core authentication identity (`id`, `email`, `hashed_password`, `role`, `created_at`).
- `learner_profiles`: Student onboarding metadata (`user_id`, `target_goal`, `weekly_hours`, `deadline_months`, `confidence_preferences`).
- `skills`: Master skill taxonomy (`id`, `name`, `category`, `required_mastery`, `difficulty_level`, `estimated_hours`).
- `skill_prerequisites`: Edge relationships between skills (`parent_skill_id`, `child_skill_id`, `dependency_strength`).
- `mastery_scores`: Live Bayesian Knowledge Tracing state (`user_id`, `skill_id`, `p_know`, `p_transit`, `p_guess`, `p_slip`, `last_updated`).
- `assessments`: Diagnostic tests (`id`, `skill_id`, `title`, `difficulty`, `pass_threshold`).
- `questions`: Test questions (`id`, `assessment_id`, `content`, `options`, `correct_answer`, `conceptual_topic`, `difficulty_level`).
- `assessment_attempts`: Test execution audit (`id`, `user_id`, `assessment_id`, `score`, `perceived_confidence`, `actual_mastery`, `created_at`).
- `learning_paths`: Generated GPS Roadmaps (`id`, `user_id`, `goal_name`, `total_hours_estimated`, `target_completion_date`, `status`).
- `learning_path_nodes`: Ordered skills/modules in a roadmap (`id`, `path_id`, `skill_id`, `step_order`, `status`, `estimated_hours`).
- `resources`: Catalog of learning items (`id`, `title`, `url`, `type`, `difficulty`, `skill_id`, `estimated_minutes`).
- `recommendations`: Recorded recommendations with explanations (`id`, `user_id`, `resource_id`, `score`, `why_reason`, `why_not_reason`).
- `retention_records`: Memory decay tracking for learning debt (`user_id`, `skill_id`, `last_practice_date`, `estimated_retention`).

---

## 4. API Architecture

All endpoints follow strict RESTful patterns under `/api/v1`:

### Endpoint Modules:
- `/api/auth`: `/register`, `/login`, `/me`, `/logout`
- `/api/profile`: `/me`, `/onboarding` (POST structured AI interview output)
- `/api/goals`: `/analyze` (Goal decomposition into required skills), `/active`
- `/api/skills`: `/`, `/{skill_id}`, `/graph` (NetworkX DAG export for frontend)
- `/api/assessments`: `/{assessment_id}`, `/submit` (Triggers BKT calculation & confidence gap analysis)
- `/api/mastery`: `/twin` (Skill Twin dataset), `/confidence-gap`
- `/api/recommendations`: `/generate` (6-Factor hybrid score + explainable text), `/history`
- `/api/roadmap`: `/generate`, `/current`, `/reroute` (Adaptive Rerouting trigger)
- `/api/simulator`: `/simulate` (What-If scenario calculator)
- `/api/ai`: `/tutor/chat` (Context-aware AI tutor endpoint), `/skip-or-learn`

---

## 5. AI/ML Pipeline Architecture

### A. Bayesian Knowledge Tracing (BKT) Engine
$$P(K_{t+1} | \text{Obs}) = \text{BKT\_Update}(P(K_t), \text{ObservedResult}, P(G), P(S), P(T))$$
- $P(K_t)$: Prior probability of knowing the skill.
- $P(T)$: Probability of transitioning from non-learned to learned state.
- $P(G)$: Probability of guessing correctly without knowing.
- $P(S)$: Probability of slipping (making a mistake despite knowing).

### B. Hybrid 6-Factor Recommender Engine
$$\text{Score} = 0.30 \cdot S_{\text{rel}} + 0.20 \cdot S_{\text{gap}} + 0.15 \cdot S_{\text{prereq}} + 0.15 \cdot S_{\text{diff}} + 0.10 \cdot S_{\text{time}} + 0.10 \cdot S_{\text{pref}}$$

### C. NetworkX Skill Dependency Graph
- Topological sorting guarantees prerequisite order before advanced topics.
- Detects circular dependencies and calculates bottleneck nodes (skills blocking maximum downstream nodes).

---

## 6. Security & Environmental Configuration

- Secret management via environment variables (`.env`).
- JWT authentication with secure password hashing (`bcrypt`/`argon2`).
- CORS authorization for frontend origin access.
