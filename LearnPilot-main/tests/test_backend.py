import sys
import os
import unittest
from fastapi.testclient import TestClient

# Add backend directory to sys.path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'backend')))

from app.main import app

class TestLearnPilotBackend(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(app)

    def test_01_health_check(self):
        response = self.client.get("/health")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["status"], "healthy")

    def test_02_skills_and_graph(self):
        response = self.client.get("/api/v1/skills/")
        self.assertEqual(response.status_code, 200)
        skills = response.json()
        self.assertTrue(len(skills) > 0)

        graph_resp = self.client.get("/api/v1/skills/graph")
        self.assertEqual(graph_resp.status_code, 200)
        graph_data = graph_resp.json()
        self.assertIn("nodes", graph_data)
        self.assertIn("edges", graph_data)

    def test_03_progress_and_readiness(self):
        response = self.client.get("/api/v1/progress/summary")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertIn("outcome_readiness_pct", data)
        self.assertIn("next_best_action", data)
        self.assertIn("learning_debt", data)

    def test_04_recommendations(self):
        response = self.client.get("/api/v1/recommendations/")
        self.assertEqual(response.status_code, 200)
        recs = response.json()
        self.assertTrue(len(recs) > 0)
        self.assertIn("why_reason", recs[0])
        self.assertIn("why_not_reason", recs[0])

    def test_05_what_if_simulator(self):
        payload = {
            "weekly_study_hours": 12.0,
            "target_deadline_months": 6.0,
            "difficulty_preference": "Balanced"
        }
        response = self.client.post("/api/v1/simulator/simulate", json=payload)
        self.assertEqual(response.status_code, 200)
        res = response.json()
        self.assertEqual(res["simulated_weekly_hours"], 12.0)
        self.assertIn("time_saved_weeks", res)

    def test_06_ai_onboarding_and_tutor(self):
        interview_payload = {
            "raw_prompt": "I want to become an AI/ML engineer in 6 months. I know Python, but am weak in Statistics. I can study 12 hours per week."
        }
        onboard_resp = self.client.post("/api/v1/ai/onboarding-interview", json=interview_payload)
        self.assertEqual(onboard_resp.status_code, 200)
        ob_data = onboard_resp.json()
        self.assertEqual(ob_data["goal"], "AI/ML Engineer")

        tutor_resp = self.client.post("/api/v1/ai/tutor", json={"message": "Why am I learning probability?"})
        self.assertEqual(tutor_resp.status_code, 200)
        self.assertIn("Probability", tutor_resp.json()["reply"])

        skip_resp = self.client.post("/api/v1/ai/skip-or-learn", json={"skill_name": "Linear Algebra"})
        self.assertEqual(skip_resp.status_code, 200)
        self.assertIn("Vectors", skip_resp.json()["topics_to_learn"])

if __name__ == "__main__":
    unittest.main()
