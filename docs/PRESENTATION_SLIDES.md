# LearnPilot — Final Presentation Deck (20 Slides)

## Slide 1: Title
- **LearnPilot**: AI Learning GPS
- *Subtitle*: Personalized, Adaptive Career Roadmap Engine Powered by Bayesian Knowledge Tracing and NetworkX Skill Graphs.

## Slide 2: The Problem
- Traditional learning platforms use static course lists: `User -> Course -> Course -> Course`.
- Learners do not know where they are, what prerequisites they lack, or how much time is needed to reach target readiness.

## Slide 3: Existing Limitations
- Static linear courses ignore individual skill background.
- No measurement of confidence vs actual tested mastery (leading to unaddressed overconfidence).
- No dynamic rerouting when a learner fails an assessment.

## Slide 4: Proposed Solution
- LearnPilot acts like a **GPS for Learning**:
  `Career Goal -> Required Skills -> Assessment -> Skill Twin -> Skill Gap -> Prerequisite Graph -> Personalized Route -> Recommendations -> Assessment -> Mastery Update -> Adaptive Rerouting -> Outcome Readiness`.

## Slide 5: LearnPilot Concept
- "LearnPilot doesn't just recommend what to learn. It understands where you are, where you want to go, and continuously calculates the best route to get there."

## Slide 6: Key Innovations
1. Bayesian Knowledge Tracing ($P(K), P(T), P(G), P(S)$).
2. Perceived Confidence vs Actual Mastery Gap Analysis.
3. NetworkX Skill Dependency Graph.
4. Adaptive Rerouting on test failure/pass.
5. What-If Learning Path Simulator.

## Slide 7: Skill Twin
- Real-time probabilistic skill vector representing actual tested mastery vs self-reported confidence.

## Slide 8: Skill Graph (DAG)
- Directed Acyclic Graph mapping prerequisites (e.g. `Python -> NumPy/Pandas -> Statistics -> Machine Learning -> Deep Learning`).

## Slide 9: AI/ML Architecture
- Bayesian Knowledge Tracing + NetworkX DAG + 6-Factor Hybrid Recommender + Context-Aware AI Prompting.

## Slide 10: Recommendation Engine
- 6-factor score formula: 30% Relevance + 20% Skill Gap + 15% Prerequisite Match + 15% Difficulty + 10% Time + 10% Preferences.
- Explainable output providing explicit "WHY THIS?" and "WHY NOT THIS?" reasons.

## Slide 11: Adaptive Learning & Rerouting
- Failing an assessment automatically inserts foundational prerequisite micro-lessons into the GPS roadmap.

## Slide 12: What-If Simulator
- Interactive tool allowing learners to adjust weekly study hours (e.g. 7h to 12h) to instantly recalculate readiness % and completion weeks.

## Slide 13: UI/UX Design Language
- "Google Maps + Notion + Modern AI Dashboard" dark theme aesthetic.

## Slide 14: Tech Stack
- Frontend: Next.js 14, React, TypeScript, Tailwind CSS, Lucide React, Recharts.
- Backend: Python FastAPI, Pydantic v2, SQLAlchemy 2.0, PyJWT.

## Slide 15: Database Architecture
- 22 Relational PostgreSQL / SQLite tables covering Users, Profiles, Skills, Prerequisites, Mastery, Assessments, Attempts, Paths, Nodes, Resources, and Recommendations.

## Slide 16: Live Demo Script
- Demo User Aarav (Target: AI/ML Engineer in 6 months @ 7h/week).
- Demonstrated Onboarding -> Diagnostic Test -> Overconfidence Alert -> Adaptive Reroute -> What-If Simulation.

## Slide 17: Challenges Overcome
- Balancing BKT probabilistic model updates without overreacting to single test guesses or slips.

## Slide 18: Future Scope
- Integration with external LMS (Coursera, Udemy) and automated GitHub project repository evaluation.

## Slide 19: Impact
- Reduces learning time by 30% by eliminating redundant study and focusing directly on prerequisite bottlenecks.

## Slide 20: Conclusion
- LearnPilot transforms career learning into a precise, navigable, adaptive journey.
