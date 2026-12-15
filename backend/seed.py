from datetime import timedelta
from app.db import Base, SessionLocal, engine
from app.models import Patient
from app.schemas import today_ist


def build_seed_patients():
    today = today_ist()
    return [
        {
            "name": "Aarav Deshmukh",
            "age": 42,
            "gender": "Male",
            "ward": "ICU",
            "department": "Cardiology",
            "doctor": "Dr. Rajesh Menon",
            "admission_date": today - timedelta(days=1),
            "status": "Admitted",
        },
        {
            "name": "Meera Krishnan",
            "age": 29,
            "gender": "Female",
            "ward": "Maternity Ward",
            "department": "Gynecology",
            "doctor": "Dr. Anita Sharma",
            "admission_date": today - timedelta(days=2),
            "status": "Admitted",
        },
        {
            "name": "Vihaan Kulkarni",
            "age": 7,
            "gender": "Male",
            "ward": "Pediatric Ward",
            "department": "Pediatrics",
            "doctor": "Dr. Priya Nair",
            "admission_date": today - timedelta(days=3),
            "status": "Admitted",
        },
        {
            "name": "Lakshmi Narayanan",
            "age": 66,
            "gender": "Female",
            "ward": "General Ward",
            "department": "General Medicine",
            "doctor": "Dr. Suresh Reddy",
            "admission_date": today - timedelta(days=4),
            "status": "Admitted",
        },
        {
            "name": "Rohan Malhotra",
            "age": 34,
            "gender": "Male",
            "ward": "Orthopedic Ward",
            "department": "Orthopedics",
            "doctor": "Dr. Vikram Singh",
            "admission_date": today - timedelta(days=5),
            "status": "Admitted",
        },
        {
            "name": "Sana Siddiqui",
            "age": 51,
            "gender": "Female",
            "ward": "Emergency Ward",
            "department": "Emergency Medicine",
            "doctor": "Dr. Farah Khan",
            "admission_date": today - timedelta(days=6),
            "status": "Admitted",
        },
        {
            "name": "Karthik Subramanian",
            "age": 58,
            "gender": "Male",
            "ward": "ICU",
            "department": "Neurology",
            "doctor": "Dr. Kavita Joshi",
            "admission_date": today - timedelta(days=8),
            "status": "Discharged",
        },
        {
            "name": "Ananya Chatterjee",
            "age": 24,
            "gender": "Female",
            "ward": "General Ward",
            "department": "General Medicine",
            "doctor": "Dr. Arjun Mehta",
            "admission_date": today - timedelta(days=10),
            "status": "Discharged",
        },
        {
            "name": "Devansh Patel",
            "age": 11,
            "gender": "Male",
            "ward": "Pediatric Ward",
            "department": "Pediatrics",
            "doctor": "Dr. Priya Nair",
            "admission_date": today - timedelta(days=12),
            "status": "Admitted",
        },
        {
            "name": "Nandini Iyer",
            "age": 31,
            "gender": "Female",
            "ward": "Maternity Ward",
            "department": "Gynecology",
            "doctor": "Dr. Anita Sharma",
            "admission_date": today - timedelta(days=14),
            "status": "Discharged",
        },
        {
            "name": "Prakash Verma",
            "age": 73,
            "gender": "Male",
            "ward": "Orthopedic Ward",
            "department": "Orthopedics",
            "doctor": "Dr. Vikram Singh",
            "admission_date": today - timedelta(days=17),
            "status": "Admitted",
        },
        {
            "name": "Zoya Ansari",
            "age": 39,
            "gender": "Other",
            "ward": "General Ward",
            "department": "Neurology",
            "doctor": "Dr. Kavita Joshi",
            "admission_date": today - timedelta(days=20),
            "status": "Admitted",
        },
        {
            "name": "Harshvardhan Rao",
            "age": 47,
            "gender": "Male",
            "ward": "Emergency Ward",
            "department": "Cardiology",
            "doctor": "Dr. Rajesh Menon",
            "admission_date": today - timedelta(days=24),
            "status": "Discharged",
        },
        {
            "name": "Divya Nambiar",
            "age": 62,
            "gender": "Female",
            "ward": "General Ward",
            "department": "General Medicine",
            "doctor": "Dr. Suresh Reddy",
            "admission_date": today - timedelta(days=28),
            "status": "Discharged",
        },
    ]


def run_seed() -> int:
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        existing = db.query(Patient).first()
        if existing is not None:
            return 0
        for row in build_seed_patients():
            db.add(Patient(**row))
        db.commit()
        return 14
    finally:
        db.close()


if __name__ == "__main__":
    inserted = run_seed()
    if inserted:
        print(f"Inserted {inserted} sample patients.")
    else:
        print("Patients table is not empty. Seed skipped.")
