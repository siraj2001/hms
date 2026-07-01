import datetime
from sqlalchemy.orm import Session
from database import SessionLocal, engine
import models
from auth import get_password_hash

# Create tables if they don't exist
models.Base.metadata.create_all(bind=engine)

db = SessionLocal()

def seed_data():
    # 1. Clear existing data
    db.query(models.Billing).delete()
    db.query(models.Admission).delete()
    db.query(models.Bed).delete()
    db.query(models.Room).delete()
    db.query(models.LabTest).delete()
    db.query(models.Prescription).delete()
    db.query(models.Medicine).delete()
    db.query(models.Appointment).delete()
    db.query(models.Doctor).delete()
    db.query(models.Patient).delete()
    db.query(models.Department).delete()
    db.query(models.User).delete()
    db.commit()

    # 2. Add Users
    admin_user = models.User(email="admin@hms.com", hashed_password=get_password_hash("admin"), role="Super Admin", is_active=True)
    doctor_user1 = models.User(email="sarah.smith@hms.com", hashed_password=get_password_hash("password"), role="Doctor", is_active=True)
    doctor_user2 = models.User(email="james.wilson@hms.com", hashed_password=get_password_hash("password"), role="Doctor", is_active=True)
    db.add_all([admin_user, doctor_user1, doctor_user2])
    db.commit()

    # 3. Add Departments
    cardiology = models.Department(name="Cardiology", description="Heart & Cardiovascular")
    neurology = models.Department(name="Neurology", description="Brain & Nerves")
    orthopedics = models.Department(name="Orthopedics", description="Bones & Muscles")
    db.add_all([cardiology, neurology, orthopedics])
    db.commit()

    # 4. Add Doctors
    dr_smith = models.Doctor(user_id=doctor_user1.id, first_name="Sarah", last_name="Smith", specialization="Cardiologist", department_id=cardiology.id, phone="555-0101")
    dr_wilson = models.Doctor(user_id=doctor_user2.id, first_name="James", last_name="Wilson", specialization="Neurologist", department_id=neurology.id, phone="555-0102")
    db.add_all([dr_smith, dr_wilson])
    db.commit()

    # 5. Add Patients
    p1 = models.Patient(first_name="John", last_name="Doe", dob=datetime.date(1980, 5, 12), gender="Male", phone="555-2021", address="123 Main St", medical_history="Hypertension")
    p2 = models.Patient(first_name="Jane", last_name="Foster", dob=datetime.date(1992, 8, 24), gender="Female", phone="555-2022", address="456 Elm St", medical_history="None")
    p3 = models.Patient(first_name="Robert", last_name="Chen", dob=datetime.date(1975, 3, 15), gender="Male", phone="555-2023", address="789 Oak Ave", medical_history="Diabetes")
    db.add_all([p1, p2, p3])
    db.commit()

    # 6. Add Appointments
    today = datetime.datetime.utcnow()
    a1 = models.Appointment(patient_id=p1.id, doctor_id=dr_smith.id, appointment_date=today + datetime.timedelta(days=1), reason="Routine Checkup", status="Scheduled")
    a2 = models.Appointment(patient_id=p2.id, doctor_id=dr_wilson.id, appointment_date=today - datetime.timedelta(days=2), reason="Migraine evaluation", status="Completed")
    a3 = models.Appointment(patient_id=p3.id, doctor_id=dr_smith.id, appointment_date=today + datetime.timedelta(days=3), reason="Blood Pressure follow-up", status="Scheduled")
    db.add_all([a1, a2, a3])
    db.commit()

    # 7. Add Rooms & Beds
    r1 = models.Room(room_number="101", room_type="ICU", capacity=2)
    r2 = models.Room(room_number="102", room_type="General", capacity=4)
    db.add_all([r1, r2])
    db.commit()

    b1 = models.Bed(room_id=r1.id, bed_number="101-A", is_occupied=True)
    b2 = models.Bed(room_id=r1.id, bed_number="101-B", is_occupied=False)
    b3 = models.Bed(room_id=r2.id, bed_number="102-A", is_occupied=True)
    b4 = models.Bed(room_id=r2.id, bed_number="102-B", is_occupied=False)
    db.add_all([b1, b2, b3, b4])
    db.commit()

    # 8. Add Admissions
    adm1 = models.Admission(patient_id=p1.id, bed_id=b1.id, admission_date=today - datetime.timedelta(days=1), reason="Observation", status="Admitted")
    adm2 = models.Admission(patient_id=p3.id, bed_id=b3.id, admission_date=today - datetime.timedelta(days=5), discharge_date=today - datetime.timedelta(days=1), reason="Surgery recovery", status="Discharged")
    db.add_all([adm1, adm2])
    db.commit()

    # 9. Add Billing
    bill1 = models.Billing(patient_id=p1.id, admission_id=adm1.id, total_amount=1500, status="Pending", invoice_date=today)
    bill2 = models.Billing(patient_id=p3.id, admission_id=adm2.id, total_amount=4250, status="Paid", invoice_date=today - datetime.timedelta(days=1))
    bill3 = models.Billing(patient_id=p2.id, total_amount=150, status="Paid", invoice_date=today - datetime.timedelta(days=2))
    db.add_all([bill1, bill2, bill3])
    db.commit()

    # 10. Add Pharmacy (Medicines)
    m1 = models.Medicine(name="Amoxicillin 500mg", category="Antibiotic", stock_quantity=200, unit_price=12, expiry_date=today + datetime.timedelta(days=365))
    m2 = models.Medicine(name="Lisinopril 10mg", category="Blood Pressure", stock_quantity=8, unit_price=8, expiry_date=today + datetime.timedelta(days=180)) # Low stock
    m3 = models.Medicine(name="Ibuprofen 400mg", category="Painkiller", stock_quantity=500, unit_price=5, expiry_date=today + datetime.timedelta(days=700))
    db.add_all([m1, m2, m3])
    db.commit()

    # 11. Add Prescriptions
    pr1 = models.Prescription(patient_id=p1.id, doctor_id=dr_smith.id, medicine_id=m2.id, dosage="1 tablet daily", date_prescribed=today)
    pr2 = models.Prescription(patient_id=p2.id, doctor_id=dr_wilson.id, medicine_id=m3.id, dosage="As needed for pain", date_prescribed=today - datetime.timedelta(days=2))
    db.add_all([pr1, pr2])
    db.commit()

    # 12. Add Lab Tests
    lt1 = models.LabTest(patient_id=p1.id, doctor_id=dr_smith.id, test_name="Complete Blood Count", test_date=today, status="Pending")
    lt2 = models.LabTest(patient_id=p3.id, doctor_id=dr_smith.id, test_name="Lipid Panel", test_date=today - datetime.timedelta(days=4), result="Cholesterol: 180, Triglycerides: 110", status="Completed")
    db.add_all([lt1, lt2])
    db.commit()

    print("Successfully seeded the database with mock data!")

if __name__ == "__main__":
    seed_data()
