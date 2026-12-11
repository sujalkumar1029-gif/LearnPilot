# PROJECT_PLAN.md — LearnPilot Implementation Roadmap & Milestones

This document details the complete 35-phase development roadmap for LearnPilot, structured for step-by-step implementation, testing, verification, and team execution.

---

## 📅 Development Milestones & Phase Map

| Phase # | Phase Name | Core Deliverables | Success & Verification Criteria |
| :--- | :--- | :--- | :--- |
| **Phase 0** | **Project Planning** | `README.md`, `ARCHITECTURE.md`, `PROJECT_PLAN.md`, `.env.example`, Monorepo folder setup. | All planning docs written, directory structure verified. |
| **Phase 1** | **Database Design** | SQLAlchemy models, Alembic setup, schema for 20+ entities, realistic seed dataset (Skills DAG, questions, resources). | Database migrations run cleanly; seed script populates demo data. |
| **Phase 2** | **Backend Foundation**| FastAPI core app, Pydantic schemas, Auth endpoints, CORS, Logging, error handling. | `pytest` test suite passes for auth, CRUD, and core health checks. |
| **Phase 3** | **Frontend Foundation**| Next.js App Router, Tailwind layout, Dark/Light mode theme, modern design system, Lucide icons, Recharts base. | Frontend starts cleanly on port 3000 with responsive layout. |
| **Phase 4** | **AI Goal Interview** | Conversational onboarding UI & API extracting target goal, deadline, hours/week, current skills into JSON schema. | Structured extraction correctly populates user profile. |
| **Phase 5** | **Goal → Skill Decomposition**| Goal Analyzer module mapping career targets (e.g. "AI/ML Engineer") to curated skill trees without hallucination. | Valid target skill list returned for standard AI/ML and software goals. |
| **Phase 6** | **Skill Graph Engine** | NetworkX DAG construction, prerequisite edge traversal, graph API, interactive visual skill graph UI. | Topological ordering verified; click skill to inspect prerequisites/status. |
| **Phase 7** | **Diagnostic Assessment**| Dynamic MCQ & concept test delivery system, scoring engine, initial skill baseline calculation. | Assessment submission yields raw score and baseline mastery vector. |
| **Phase 8** | **Confidence vs Actual Mastery**| Confidence self-assessment prompt before test, calculation of Confidence Gap = $\| \text{Confidence} - \text{Mastery} \|$, Over/Under confidence warnings. | Displays Overconfidence alert when confidence is significantly higher than score. |
| **Phase 9** | **Knowledge Tracing (BKT)**| Implement Bayesian Knowledge Tracing engine ($P(K), P(T), P(G), P(S)$), persistent mastery history. | Mastery updates dynamically after each test attempt; history retained. |
| **Phase 10**| **Skill Gap Analysis** | $ \text{Skill Gap} = \text{Required Mastery} - \text{Current Mastery} $, gap ranking, bottleneck detection (e.g. "Statistics blocks 4 downstream skills"). | Accurately identifies and highlights the primary learning bottleneck. |
| **Phase 11**| **Resource Recommendation**| Hybrid 6-factor score calculator (Relevance, Gap, Prereqs, Difficulty, Time, Prefs), Sentence Transformers semantic matcher. | Scored learning items returned sorted by total compatibility. |
| **Phase 12**| **Explainable Recommendations**| Explainability generator providing explicit "Why this?" and "Why not this?" textual reasoning for every item. | Clear, human-readable explanation produced for all recommendations. |
| **Phase 13**| **Personalized Learning GPS**| Central GPS Roadmap Generator creating step-by-step sequence with daily tasks, weekly milestones, estimated completion. | Sequential learning path generated adhering strictly to prerequisite graph. |
| **Phase 14**| **Adaptive Rerouting** | Triggered on test fail/pass: adds prerequisite micro-lessons if failed, skips redundant revision if mastered. | Simulated test failure automatically updates and reschedules future roadmap nodes. |
| **Phase 15**| **What-If Learning Simulator**| Interactive UI & recalculation engine for tweaking hours/week, target deadline, skill skips to see instant readiness shift. | Changing hours from 7h to 12h recalculates completion date instantly. |
| **Phase 16**| **"Skip or Learn?" Engine**| Decision tool analyzing immediate vs downstream impact when user asks to skip a topic, generating granular sub-topic advice. | Returns precise sub-topic recommendation (e.g. Learn Vectors/Matrices, skip rest). |
| **Phase 17**| **Retention Engine** | Forgetting curve estimation based on days since last practice, generating 15-min revision triggers. | Correctly flags skills unpracticed for 20+ days as needing revision. |
| **Phase 18**| **Learning Debt Tracker** | Aggregates missed tasks, failed assessments, skipped prereqs, overdue revisions into a single Learning Debt metric. | Learning Debt index displays prioritized recovery plan. |
| **Phase 19**| **Next Best Action Engine**| Single focused dashboard recommendation answering "What should I do right now?" with duration and goal impact. | Dashboard displays top recommended task with estimated time and impact level. |
| **Phase 20**| **Outcome Readiness Model** | Multi-factor weighted readiness formula (Mastery, Assessments, Projects, Consistency, Prereqs, Interview). | Outcome readiness % calculated with explicit disclaimer. |
| **Phase 21**| **Resume Analyzer** | PDF/Text resume parser extracting skills, projects, tools, and matching against target goal skill tree. | Extracted resume skills integrated directly into Skill Twin baseline. |
| **Phase 22**| **Job Description Analyzer**| Raw text JD parser extracting required vs preferred skills and comparing against user's Skill Twin. | Produces target job gap analysis and custom learning path. |
| **Phase 23**| **AI Project Recommender** | Project generator matching weak skill combinations with realistic portfolio project specifications. | Recommends targeted hands-on project for missing skill set. |
| **Phase 24**| **Context-Aware AI Tutor** | Conversational tutor aware of user's current skill, goal, weak topics, and active roadmap node. | Tutor answers questions referencing exact position in learning path. |
| **Phase 25**| **Master Dashboard UI** | Integrated startup-grade dashboard combining GPS progress, Next Best Action, Skill DNA, and interactive widgets. | Complete responsive dashboard functioning with live backend state. |
| **Phase 26**| **Career Readiness View** | Comprehensive report view breaking down Technical, Project, Resume, and Interview readiness. | Displays visual radar chart and readiness breakdown. |
| **Phase 27**| **Gamification (Optional)**| Lightweight XP, streak counter, level badges, and milestone unlock triggers. | Streak counter increments on daily session submission. |
| **Phase 28**| **Testing Suite** | Unit tests for Backend, ML BKT/Graph logic, and Frontend component testing. | All test suites run and pass cleanly. |
| **Phase 29**| **Security Hardening** | Environment isolation, secret audit, payload validation, CORS, rate limiting, SQL injection protection. | Zero hardcoded secrets, input sanitization verified. |
| **Phase 30**| **Performance Tuning** | In-memory graph caching, embedding query optimization, fast API responses (<200ms). | Query execution and recommendation endpoint benchmarks passed. |
| **Phase 31**| **Deployment Setup** | Docker compose configuration, Vercel frontend config, Render/Railway backend setup, health check endpoint. | `/health` endpoint operational; Docker containers build successfully. |
| **Phase 32**| **Demo Data & Walkthrough**| Realistic demo profile ("Aarav" - AI/ML Goal), end-to-end demo script proving all 12 demo steps. | Full demo script executed seamlessly from onboarding to rerouting. |
| **Phase 33**| **UI/UX Polish** | Final aesthetic check adhering to "Google Maps + Notion + Modern AI Dashboard" design language. | Startup-quality UI polished with smooth transitions and zero placeholder content. |
| **Phase 34**| **Documentation Pack** | `README.md`, `ARCHITECTURE.md`, `API_DOCUMENTATION.md`, `AI_ML_DOCUMENTATION.md`, `SETUP_GUIDE.md`, `DEPLOYMENT.md`. | Comprehensive documentation published across project repository. |
| **Phase 35**| **Final Presentation Material**| 20-slide structured presentation outline for showcase and demo video plan. | Presentation materials generated and saved in `docs/presentation/`. |

---

## 👥 Team Responsibilities (4-Member Virtual Team Mapping)

- **Member 1 (Frontend/UI)**: Next.js pages, Tailwind styling, Recharts graphs, Dashboard, Simulator UI, Onboarding UI.
- **Member 2 (Backend)**: FastAPI routes, SQLAlchemy models, Database migrations, Auth session, Assessment APIs.
- **Member 3 (AI/ML)**: Goal Analyzer, BKT algorithm, NetworkX graph logic, Hybrid Recommender, Simulator engine, AI Tutor prompts.
- **Member 4 (Data/Integration)**: Seed datasets, Assessment item bank, Resume/JD parser, End-to-end testing, Docker & Documentation.
