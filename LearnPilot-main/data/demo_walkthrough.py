import sys
import os
import unittest
from fastapi.testclient import TestClient

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'backend')))

from app.main import app

def run_demo_walkthrough():
    client = TestClient(app)
    print("=" * 60)
    print("      LEARNPILOT MASTER DEMO WALKTHROUGH (PHASE 32)")
    print("=" * 60)

    # 1. Show Goal
    prof = client.get("/api/v1/profile/me").json()
    print(f"[Step 1: Goal Profile] Learner: Aarav | Target: {prof.get('target_role', 'AI/ML Engineer')} | Deadline: {prof.get('deadline', '6 months')}")

    # 2. Skill Twin & Baseline
    twin = client.get("/api/v1/mastery/twin").json()
    print("\n[Step 2 & 4: Skill Twin Baseline]")
    for item in twin:
        if item['skill_name'] in ['Python', 'Statistics', 'DSA', 'SQL', 'Machine Learning', 'Git']:
            print(f"  • {item['skill_name']}: {int(item['mastery_level']*100)}% ({item['status']})")

    # Fetch real assessment ID
    skills_list = client.get("/api/v1/skills/").json()
    stat_skill = next((s for s in skills_list if s['name'] == 'Statistics'), skills_list[0])
    ass_data = client.get(f"/api/v1/assessments/skill/{stat_skill['id']}").json()
    ass_id = ass_data['id']

    # 3. Diagnostic & Confidence Gap (Phase 8)
    submit_res = client.post("/api/v1/assessments/submit", json={
        "assessment_id": ass_id,
        "perceived_confidence": 0.90,
        "answers": {"q1": "Wrong Answer Accuracy"}
    }).json()
    print(f"\n[Step 3 & 10: Diagnostic & Failure Simulation]")
    print(f"  • Perceived Confidence: {int(submit_res['perceived_confidence']*100)}%")
    print(f"  • Actual Score: {int(submit_res['score']*100)}%")
    print(f"  • Confidence Gap: +{int(submit_res['confidence_gap']*100)}% (Overconfidence Warning)")

    # 5. Show Biggest Skill Gap & Bottleneck (Phase 10)
    summary = client.get("/api/v1/progress/summary").json()
    print(f"\n[Step 5: Biggest Skill Gap]")
    print(f"  • Bottleneck: {summary['next_best_action']['reason']}")

    # 6. Generate Roadmap (Phase 13)
    roadmap = client.get("/api/v1/roadmap/current").json()
    print(f"\n[Step 6: GPS Roadmap Generated]")
    print(f"  • Goal: {roadmap['goal_name']} | Steps: {len(roadmap['nodes'])} modules")

    # 7. Show Recommendation Explanation (Phase 12)
    recs = client.get("/api/v1/recommendations/").json()
    print(f"\n[Step 7: Explainable Recommendation]")
    print(f"  • Resource: {recs[0]['resource']['title']}")
    print(f"  • WHY THIS? {recs[0]['why_reason']}")
    print(f"  • WHY NOT THIS? {recs[0]['why_not_reason']}")

    # 8 & 9. What-If Simulator (Phase 15)
    sim = client.post("/api/v1/simulator/simulate", json={"weekly_study_hours": 12.0}).json()
    print(f"\n[Steps 8 & 9: What-If Simulator]")
    print(f"  • Changing hours from 7h to 12h/week:")
    print(f"  • Completion Timeline: {sim['current_weeks_to_finish']} weeks ➔ {sim['simulated_weeks_to_finish']} weeks (Saved {sim['time_saved_weeks']} weeks!)")
    print(f"  • Projected Readiness: {sim['current_readiness_pct']}% ➔ {sim['simulated_readiness_pct']}% (+{sim['readiness_delta_pct']}%)")

    # 11. Automatic Rerouting (Phase 14)
    print(f"\n[Step 11 & 12: Automatic Rerouting & Updated Readiness]")
    print(f"  • Reroute Message: {submit_res['reroute_message']}")
    print(f"  • Outcome Readiness Score: {summary['outcome_readiness_pct']}%")
    print("=" * 60)
    print("      DEMO WALKTHROUGH COMPLETED SUCCESSFULLY!")
    print("=" * 60)

if __name__ == "__main__":
    run_demo_walkthrough()
