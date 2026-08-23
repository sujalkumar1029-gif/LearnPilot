import sys
import os
from datetime import datetime, timezone, timedelta

# Append backend directory to path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'backend')))

from app.database import Base, engine, SessionLocal
from app.models import (
    User, LearnerProfile, Goal, Skill, SkillPrerequisite, Resource, ResourceSkill,
    Assessment, Question, AssessmentAttempt, MasteryScore, LearningPath, LearningPathNode,
    Project, UserProject, RetentionRecord, LearningSession, Notification
)
import hashlib

def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode()).hexdigest()


def seed_database():
    print("Initializing Database tables...")
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()

    try:
        print("Seeding Skills Taxonomy...")
        skills_dict = {}

        skills_data = [
            {"name": "Python", "category": "Programming", "difficulty_level": "Beginner", "required_mastery": 0.80, "estimated_hours": 20},
            {"name": "OOP", "category": "Programming", "difficulty_level": "Intermediate", "required_mastery": 0.75, "estimated_hours": 15},
            {"name": "DSA", "category": "CS Fundamentals", "difficulty_level": "Intermediate", "required_mastery": 0.70, "estimated_hours": 35},
            {"name": "SQL", "category": "Data Engineering", "difficulty_level": "Beginner", "required_mastery": 0.75, "estimated_hours": 15},
            {"name": "NumPy/Pandas", "category": "Data Science", "difficulty_level": "Beginner", "required_mastery": 0.80, "estimated_hours": 15},
            {"name": "Data Analysis", "category": "Data Science", "difficulty_level": "Intermediate", "required_mastery": 0.75, "estimated_hours": 20},
            {"name": "Linear Algebra", "category": "Math", "difficulty_level": "Intermediate", "required_mastery": 0.75, "estimated_hours": 25},
            {"name": "Statistics", "category": "Math", "difficulty_level": "Intermediate", "required_mastery": 0.80, "estimated_hours": 30},
            {"name": "Probability", "category": "Math", "difficulty_level": "Intermediate", "required_mastery": 0.75, "estimated_hours": 20},
            {"name": "ML Evaluation", "category": "Machine Learning", "difficulty_level": "Intermediate", "required_mastery": 0.85, "estimated_hours": 15},
            {"name": "Machine Learning", "category": "Machine Learning", "difficulty_level": "Advanced", "required_mastery": 0.80, "estimated_hours": 40},
            {"name": "Deep Learning", "category": "Machine Learning", "difficulty_level": "Advanced", "required_mastery": 0.80, "estimated_hours": 45},
            {"name": "Computer Vision", "category": "AI Specialty", "difficulty_level": "Advanced", "required_mastery": 0.75, "estimated_hours": 30},
            {"name": "NLP", "category": "AI Specialty", "difficulty_level": "Advanced", "required_mastery": 0.75, "estimated_hours": 30},
            {"name": "Git", "category": "DevOps", "difficulty_level": "Beginner", "required_mastery": 0.80, "estimated_hours": 10},
            {"name": "Docker", "category": "DevOps", "difficulty_level": "Intermediate", "required_mastery": 0.75, "estimated_hours": 15},
            {"name": "Deployment", "category": "DevOps", "difficulty_level": "Intermediate", "required_mastery": 0.75, "estimated_hours": 20},
        ]

        for sk in skills_data:
            skill_obj = Skill(
                name=sk["name"],
                category=sk["category"],
                difficulty_level=sk["difficulty_level"],
                required_mastery=sk["required_mastery"],
                estimated_hours=sk["estimated_hours"],
                description=f"Mastery of {sk['name']} concepts and practical applications."
            )
            db.add(skill_obj)
            db.flush()
            skills_dict[sk["name"]] = skill_obj

        print("Seeding Prerequisite Relationships...")
        prereqs = [
            ("Python", "NumPy/Pandas"),
            ("Python", "OOP"),
            ("Python", "DSA"),
            ("NumPy/Pandas", "Data Analysis"),
            ("Statistics", "Probability"),
            ("Probability", "ML Evaluation"),
            ("Python", "Machine Learning"),
            ("Statistics", "Machine Learning"),
            ("Linear Algebra", "Machine Learning"),
            ("Data Analysis", "Machine Learning"),
            ("Machine Learning", "Deep Learning"),
            ("Deep Learning", "Computer Vision"),
            ("Deep Learning", "NLP"),
            ("Git", "Docker"),
            ("Docker", "Deployment"),
            ("Machine Learning", "Deployment")
        ]

        for parent_name, child_name in prereqs:
            parent_skill = skills_dict[parent_name]
            child_skill = skills_dict[child_name]
            prereq_obj = SkillPrerequisite(
                parent_skill_id=parent_skill.id,
                child_skill_id=child_skill.id,
                strength=1.0
            )
            db.add(prereq_obj)

        print("Seeding Learning Resources...")
        resources_data = [
            {"title": "Python for Data Science Masterclass", "url": "https://example.com/python-ds", "type": "Course", "difficulty": "Beginner", "minutes": 180, "skill": "Python"},
            {"title": "Complete Pandas & NumPy Cookbook", "url": "https://example.com/pandas-cookbook", "type": "Documentation", "difficulty": "Beginner", "minutes": 120, "skill": "NumPy/Pandas"},
            {"title": "Practical Statistics for Data Scientists", "url": "https://example.com/stats-book", "type": "Book", "difficulty": "Intermediate", "minutes": 240, "skill": "Statistics"},
            {"title": "Understanding Confusion Matrix & Precision-Recall", "url": "https://example.com/ml-eval", "type": "Article", "difficulty": "Intermediate", "minutes": 45, "skill": "ML Evaluation"},
            {"title": "Machine Learning Specialization by Andrew Ng", "url": "https://example.com/ml-specialization", "type": "Course", "difficulty": "Intermediate", "minutes": 600, "skill": "Machine Learning"},
            {"title": "Deep Learning with PyTorch Hands-On", "url": "https://example.com/pytorch-dl", "type": "Video", "difficulty": "Advanced", "minutes": 300, "skill": "Deep Learning"},
            {"title": "Docker & FastAPI Containerization Crash Course", "url": "https://example.com/docker-fastapi", "type": "Video", "difficulty": "Intermediate", "minutes": 90, "skill": "Docker"},
        ]

        for r_data in resources_data:
            res_obj = Resource(
                title=r_data["title"],
                url=r_data["url"],
                type=r_data["type"],
                difficulty=r_data["difficulty"],
                estimated_minutes=r_data["minutes"]
            )
            db.add(res_obj)
            db.flush()
            
            target_skill = skills_dict[r_data["skill"]]
            res_skill = ResourceSkill(
                resource_id=res_obj.id,
                skill_id=target_skill.id,
                relevance_score=0.95
            )
            db.add(res_skill)

        print("Seeding Diagnostic Assessments & Questions...")
        for skill_name, skill_obj in skills_dict.items():
            assessment = Assessment(
                skill_id=skill_obj.id,
                title=f"{skill_name} Diagnostic Assessment",
                description=f"Evaluate your actual mastery level in {skill_name}.",
                passing_score=0.70,
                time_limit_minutes=15
            )
            db.add(assessment)
            db.flush()

            # Add sample diagnostic questions
            if skill_name == "Statistics":
                q1 = Question(
                    assessment_id=assessment.id,
                    question_text="What metric is preferred for evaluating performance on highly imbalanced datasets?",
                    question_type="MCQ",
                    options_json=["Accuracy", "F1 Score / Precision-Recall AUC", "Mean Absolute Error", "R-Squared"],
                    correct_answer="F1 Score / Precision-Recall AUC",
                    explanation="Accuracy is misleading on imbalanced data because predicting the majority class yields deceptively high accuracy.",
                    difficulty="Medium",
                    conceptual_concept="Evaluation Metrics"
                )
                q2 = Question(
                    assessment_id=assessment.id,
                    question_text="In hypothesis testing, what does a p-value less than 0.05 signify?",
                    question_type="MCQ",
                    options_json=["Statistically significant evidence to reject the null hypothesis", "The null hypothesis is 95% likely true", "There is zero probability of error", "The sample size is too small"],
                    correct_answer="Statistically significant evidence to reject the null hypothesis",
                    explanation="A p-value < 0.05 provides sufficient statistical evidence against the null hypothesis at the 5% significance level.",
                    difficulty="Medium",
                    conceptual_concept="Hypothesis Testing"
                )
                db.add_all([q1, q2])

            elif skill_name == "Python":
                q1 = Question(
                    assessment_id=assessment.id,
                    question_text="What is the time complexity of looking up a key in a standard Python dictionary?",
                    question_type="MCQ",
                    options_json=["O(1) average", "O(N)", "O(log N)", "O(N^2)"],
                    correct_answer="O(1) average",
                    explanation="Python dictionaries are implemented using hash tables with O(1) average lookup time.",
                    difficulty="Easy",
                    conceptual_concept="Data Structures"
                )
                db.add(q1)

        db.commit()
        print("Database seeded successfully with master skills taxonomy, prerequisite DAG, resources, and diagnostic assessments!")

    except Exception as e:
        db.rollback()
        print(f"Error seeding database: {e}")
        raise e
    finally:
        db.close()

if __name__ == "__main__":
    seed_database()
