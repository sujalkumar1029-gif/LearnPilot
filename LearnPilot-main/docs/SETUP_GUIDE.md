# SETUP_GUIDE.md — LearnPilot Local Setup & Execution Guide

Follow these simple steps to run LearnPilot locally:

## Prerequisites
- Python 3.11+
- Node.js 18+ & npm

---

## 1. Database Initialization & Seeding
```bash
# Seed the database with master skills taxonomy, prerequisite DAG, diagnostic questions, and Aarav demo user:
python data/seed_data.py
```
Output:
`Database seeded successfully with all tables, taxonomy, and Aarav demo user!`

---

## 2. Backend Server Setup (FastAPI)
```bash
# Install backend dependencies (if not already installed)
pip install -r backend/requirements.txt

# Start backend server on port 8000
python -m uvicorn backend.app.main:app --reload --port 8000
```
- API Base URL: `http://localhost:8000/api/v1`
- Swagger Documentation: `http://localhost:8000/docs`
- Health Check: `http://localhost:8000/health`

---

## 3. Frontend Application Setup (Next.js)
```bash
cd frontend

# Install frontend dependencies
npm install

# Start Next.js development server on port 3000
npm run dev
```
- Web Application: `http://localhost:3000`

---

## 4. Running Verification Tests
```bash
# Backend unit & endpoint tests
python tests/test_backend.py
```
Output:
`Ran 6 tests in 0.255s - OK`
