from fastapi import FastAPI
from database import engine
import models, schemas, auth
from fastapi.middleware.cors import CORSMiddleware
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from datetime import timedelta
from database import get_db

# Create database tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Hospital Management System API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Allow all for local dev (Vite might use 5174)
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "Welcome to the Hospital Management System API"}

@app.post("/register", response_model=schemas.UserResponse)
def register_user(user: schemas.UserCreate, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.email == user.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    hashed_password = auth.get_password_hash(user.password)
    db_user = models.User(email=user.email, hashed_password=hashed_password, role=user.role)
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

@app.post("/token", response_model=schemas.Token)
def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == form_data.username).first()
    if not user or not auth.verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token_expires = timedelta(minutes=auth.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = auth.create_access_token(
        data={"sub": user.email, "role": user.role}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

@app.get("/users/me", response_model=schemas.UserResponse)
def read_users_me(current_user: models.User = Depends(auth.get_current_user)):
    return current_user

from typing import List

# --- Phase 2 Routes ---

@app.post("/patients", response_model=schemas.PatientResponse)
def create_patient(patient: schemas.PatientCreate, db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    db_patient = models.Patient(**patient.model_dump(), user_id=current_user.id)
    db.add(db_patient)
    db.commit()
    db.refresh(db_patient)
    return db_patient

@app.get("/patients", response_model=List[schemas.PatientResponse])
def get_patients(skip: int = 0, limit: int = 100, db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    # Simple list for doctors and admins, or own profile for patients
    patients = db.query(models.Patient).offset(skip).limit(limit).all()
    return patients

@app.post("/doctors", response_model=schemas.DoctorResponse)
def create_doctor(doctor: schemas.DoctorCreate, db: Session = Depends(get_db), current_user: models.User = Depends(auth.require_role("Super Admin"))):
    # Only super admin can create doctors for now
    db_doctor = models.Doctor(**doctor.model_dump(), user_id=current_user.id) # In reality, you'd specify the user_id
    db.add(db_doctor)
    db.commit()
    db.refresh(db_doctor)
    return db_doctor

@app.get("/doctors", response_model=List[schemas.DoctorResponse])
def get_doctors(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    doctors = db.query(models.Doctor).offset(skip).limit(limit).all()
    return doctors

@app.post("/appointments", response_model=schemas.AppointmentResponse)
def create_appointment(appointment: schemas.AppointmentCreate, db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    patient = db.query(models.Patient).filter(models.Patient.user_id == current_user.id).first()
    if not patient:
        raise HTTPException(status_code=400, detail="User is not registered as a patient")
    
    db_appointment = models.Appointment(**appointment.model_dump(), patient_id=patient.id)
    db.add(db_appointment)
    db.commit()
    db.refresh(db_appointment)
    return db_appointment

@app.get("/appointments", response_model=List[schemas.AppointmentResponse])
def get_appointments(db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    # Returns appointments relevant to the user
    if current_user.role == "Doctor":
        doctor = db.query(models.Doctor).filter(models.Doctor.user_id == current_user.id).first()
        if doctor:
            return db.query(models.Appointment).filter(models.Appointment.doctor_id == doctor.id).all()
    elif current_user.role == "Patient":
        patient = db.query(models.Patient).filter(models.Patient.user_id == current_user.id).first()
        if patient:
            return db.query(models.Appointment).filter(models.Appointment.patient_id == patient.id).all()
    
    return db.query(models.Appointment).all()

# --- Phase 3 Routes ---

@app.get("/beds", response_model=List[schemas.BedResponse])
def get_beds(db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    return db.query(models.Bed).all()

@app.post("/admissions", response_model=schemas.AdmissionResponse)
def create_admission(admission: schemas.AdmissionCreate, db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    bed = db.query(models.Bed).filter(models.Bed.id == admission.bed_id).first()
    if not bed or bed.is_occupied:
        raise HTTPException(status_code=400, detail="Bed is not available")
    bed.is_occupied = True
    db_admission = models.Admission(**admission.model_dump())
    db.add(db_admission)
    db.commit()
    db.refresh(db_admission)
    return db_admission

@app.get("/admissions", response_model=List[schemas.AdmissionResponse])
def get_admissions(db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    return db.query(models.Admission).all()

@app.post("/billing", response_model=schemas.BillingResponse)
def create_billing(billing: schemas.BillingCreate, db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    db_billing = models.Billing(**billing.model_dump())
    db.add(db_billing)
    db.commit()
    db.refresh(db_billing)
    return db_billing

@app.get("/billing", response_model=List[schemas.BillingResponse])
def get_billing(db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    if current_user.role == "Patient":
        patient = db.query(models.Patient).filter(models.Patient.user_id == current_user.id).first()
        if patient:
            return db.query(models.Billing).filter(models.Billing.patient_id == patient.id).all()
    return db.query(models.Billing).all()

# --- Phase 4 Routes ---

@app.post("/medicines", response_model=schemas.MedicineResponse)
def create_medicine(medicine: schemas.MedicineCreate, db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    db_medicine = models.Medicine(**medicine.model_dump())
    db.add(db_medicine)
    db.commit()
    db.refresh(db_medicine)
    return db_medicine

@app.get("/medicines", response_model=List[schemas.MedicineResponse])
def get_medicines(db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    return db.query(models.Medicine).all()

@app.post("/prescriptions", response_model=schemas.PrescriptionResponse)
def create_prescription(prescription: schemas.PrescriptionCreate, db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    db_prescription = models.Prescription(**prescription.model_dump())
    db.add(db_prescription)
    db.commit()
    db.refresh(db_prescription)
    return db_prescription

@app.get("/prescriptions", response_model=List[schemas.PrescriptionResponse])
def get_prescriptions(db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    return db.query(models.Prescription).all()

@app.post("/labtests", response_model=schemas.LabTestResponse)
def create_labtest(labtest: schemas.LabTestCreate, db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    db_labtest = models.LabTest(**labtest.model_dump())
    db.add(db_labtest)
    db.commit()
    db.refresh(db_labtest)
    return db_labtest

@app.get("/labtests", response_model=List[schemas.LabTestResponse])
def get_labtests(db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    return db.query(models.LabTest).all()

# --- Phase 5 Analytics ---

from sqlalchemy import func

@app.get("/kpis")
def get_kpis(db: Session = Depends(get_db), current_user: models.User = Depends(auth.require_role("Super Admin"))):
    total_patients = db.query(models.Patient).count()
    total_doctors = db.query(models.Doctor).count()
    total_appointments = db.query(models.Appointment).count()
    
    # Calculate revenue
    total_revenue = db.query(func.sum(models.Billing.total_amount)).filter(models.Billing.status == 'Paid').scalar() or 0
    
    # Calculate bed occupancy
    total_beds = db.query(models.Bed).count()
    occupied_beds = db.query(models.Bed).filter(models.Bed.is_occupied == True).count()
    occupancy_rate = (occupied_beds / total_beds * 100) if total_beds > 0 else 0

    return {
        "total_patients": total_patients,
        "total_doctors": total_doctors,
        "total_appointments": total_appointments,
        "total_revenue": total_revenue,
        "bed_occupancy_rate": occupancy_rate,
        "occupied_beds": occupied_beds,
        "total_beds": total_beds
    }
