# DEPLOYMENT.md — Production Deployment & Containerization Guide

LearnPilot is designed for free/low-cost cloud deployment:

- **Frontend**: Deployed on Vercel (Next.js native integration).
- **Backend API**: Deployed on Render / Railway / Fly.io.
- **Database**: Supabase PostgreSQL.
- **Vector Search**: Qdrant Cloud or local in-memory fallback.

---

## Docker Compose Deployment

A `docker-compose.yml` file is provided in `docker/docker-compose.yml`:

```bash
cd docker
docker-compose up --build -d
```

### Services Containers:
1. `learnpilot-backend`: FastAPI Python service container running on port 8000.
2. `learnpilot-frontend`: Next.js production build container running on port 3000.
3. `learnpilot-db`: PostgreSQL 15 database container running on port 5432.
