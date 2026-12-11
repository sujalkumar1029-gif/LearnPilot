# LearnPilot — AI Learning GPS

[![CI](https://github.com/sujalkumar1029-gif/LearnPilot/actions/workflows/ci.yml/badge.svg)](https://github.com/sujalkumar1029-gif/LearnPilot/actions/workflows/ci.yml)
![Python](https://img.shields.io/badge/python-3.11-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-Pydantic%20v2-009688?logo=fastapi&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-14-000000?logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.3-3178C6?logo=typescript&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-local%20dev-003B57?logo=sqlite&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-ready-4169E1?logo=postgresql&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-green)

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
├── frontend/              # Next.js 14 app (App Router, Tailwind, Recharts)
├── backend/
│   ├── app/
│   │   ├── main.py        # FastAPI app, CORS, router registration
│   │   ├── models.py      # SQLAlchemy 2.0 models
│   │   ├── schemas.py     # Pydantic v2 request/response models
│   │   ├── routers/       # auth, goals, skills, mastery, roadmap, simulator, …
│   │   └── services/      # AI engine: BKT, NetworkX graph, recommender, simulator
│   ├── requirements.txt   # full runtime (includes the embedding model)
│   └── requirements-dev.txt  # subset needed to import the app and run tests
├── data/                  # skill taxonomy, prerequisite DAG, seed script
├── docs/                  # architecture, API, deployment and ML write-ups
├── tests/                 # API test suite (pytest)
└── docker/                # compose files and Dockerfiles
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
# from the repository root
python -m venv .venv
source .venv/bin/activate
pip install -r backend/requirements-dev.txt

python data/seed_data.py      # tests assume the seeded skill taxonomy
python -m pytest tests/ -q    # 6 API tests

cd frontend
npm ci
npm run build                 # type-check + production build
```

CI runs the same two jobs on every push and pull request: backend seed + pytest, and frontend install + build. The full `backend/requirements.txt` is not installed in CI because it pulls `sentence-transformers` and torch (~800 MB), which the API tests do not import.

---

## 📜 License

MIT — see [LICENSE](LICENSE).
