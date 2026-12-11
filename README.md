# LearnPilot — AI Learning GPS

> **"LearnPilot doesn't just recommend what to learn. It understands where you are, where you want to go, and continuously calculates the best route to get there."**

LearnPilot is a production-quality, personalized learning platform that acts like a GPS for career development. Instead of static course lists, LearnPilot constructs a dynamic **Skill Twin**, tracks actual vs. perceived confidence, models mastery with **Bayesian Knowledge Tracing (BKT)**, constructs a **NetworkX Skill Graph**, and provides **Adaptive Rerouting** and **What-If Simulations**.

---

## 🌟 Key Features

1. **AI Goal Onboarding Interview**: Conversational AI goal extraction into structured targets (e.g. Target Goal, Available Hours/Week, Target Timeline, Known/Weak Skills).
2. **Skill Twin & Confidence Gap Analysis**: Visualizes your actual skill levels vs your self-reported confidence to surface overconfidence or underestimation.
3. **NetworkX Skill Dependency Graph**: Maps prerequisite trees (e.g., Python → NumPy/Pandas → Statistics → Machine Learning → Deep Learning) to discover the exact prerequisite path.
4. **Bayesian Knowledge Tracing (BKT)**: Probabilistic update model ($P(K)$, $P(T)$, $P(G)$, $P(S)$) updating real-time mastery after every diagnostic assessment.
5. **Hybrid & Explainable Recommendation Engine**: 6-factor scored resource recommendations with explicit "Why this?" and "Why not this?" logic.
6. **Adaptive Rerouting**: Dynamic roadmap adjustment — failing a topic inserts prerequisite micro-lessons; excelling allows skipping redundant review.
7. **What-If Learning Simulator**: Interactive tool to tweak weekly study hours, deadlines, and target skills to simulate readiness completion dates.
8. **Skip or Learn Engine & Learning Debt Tracker**: Evaluates if a skill can be partially skipped, and prioritizes overdue revisions or missed concepts.
9. **Outcome & Career Readiness Dashboard**: Comprehensive holistic score (Technical, Project evidence, Interview readiness, Consistency) toward your dream target role.

---

## 🏗️ Architecture & Stack Overview

- **Frontend**: Next.js 14 (App Router), React, TypeScript, Tailwind CSS, Lucide Icons, Recharts visualizer.
- **Backend**: FastAPI (Python), Pydantic v2 validation, SQLAlchemy 2.0 ORM, Alembic migrations, PyJWT auth.
- **Database**: PostgreSQL (with SQLite zero-config local dev fallback) & Supabase compatibility.
- **AI/ML Engine**:
  - `NetworkX`: Skill dependency graph construction & DAG traversal.
  - `Bayesian Knowledge Tracing`: Probabilistic skill state estimation.
  - `Sentence-Transformers` / Cosine similarity: Vector search for learning resource matching.
  - AI Tutor & Context-Aware Prompting.

---

## 📁 Repository Structure

```
learnpilot/
├── frontend/              # Next.js frontend app (App router, Tailwind, Components)
├── backend/               # FastAPI backend (Routes, Controllers, DB Models, Schemas)
├── ml/                    # AI/ML engine (BKT model, NetworkX graph, Recommender, Simulator)
├── data/                  # Predefined skill database, prerequisite graphs, sample resources
├── docs/                  # Architecture specs, DB schemas, API docs, presentation materials
├── tests/                 # End-to-end and unit test suites (Pytest, Frontend tests)
└── docker/                # Container configurations (docker-compose, Dockerfiles)
```

---

## 🚀 Quick Start & Development Guide

### Prerequisites
- Python 3.11+
- Node.js 18+ & npm
- PostgreSQL (optional for local dev, SQLite is active by default in dev mode)

### 1. Backend Setup
```bash
cd backend
python -m venv venv
# On Windows:
venv\Scripts\activate
# On Linux/macOS:
source venv/bin/activate

pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
Backend API will run at `http://localhost:8000` (Swagger docs at `http://localhost:8000/docs`).

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Frontend web app will run at `http://localhost:3000`.

---

## 🧪 Testing

```bash
# Run backend tests
cd backend && pytest

# Run ML engine tests
cd ml && pytest tests/

# Run frontend tests
cd frontend && npm test
```

---

## 📜 License
MIT License. Built for LearnPilot AI Development.
