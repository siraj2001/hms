from sqlalchemy import Boolean, Column, ForeignKey, Integer, String, DateTime
from sqlalchemy.orm import relationship
from database import Base
import datetime

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    role = Column(String) # Super Admin, Doctor, Receptionist, Patient, etc.
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class Patient(Base):
    __tablename__ = "patients"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True)
    first_name = Column(String)
    last_name = Column(String)
    date_of_birth = Column(DateTime)
    blood_group = Column(String)
    contact_number = Column(String)
    address = Column(String)
    
    user = relationship("User")

class Department(Base):
    __tablename__ = "departments"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True)
    description = Column(String)

class Doctor(Base):
    __tablename__ = "doctors"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True)
    department_id = Column(Integer, ForeignKey("departments.id"))
    first_name = Column(String)
    last_name = Column(String)
    specialization = Column(String)
    consultation_fee = Column(Integer)
    
    user = relationship("User")
    department = relationship("Department")

class Appointment(Base):
    __tablename__ = "appointments"

    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("patients.id"))
    doctor_id = Column(Integer, ForeignKey("doctors.id"))
    appointment_date = Column(DateTime)
    status = Column(String, default="Scheduled") # Scheduled, Completed, Cancelled
    notes = Column(String)
    
    patient = relationship("Patient")
    doctor = relationship("Doctor")

class Room(Base):
    __tablename__ = "rooms"
    
    id = Column(Integer, primary_key=True, index=True)
    room_number = Column(String, unique=True, index=True)
    room_type = Column(String) # ICU, General Ward, Private

class Bed(Base):
    __tablename__ = "beds"
    
    id = Column(Integer, primary_key=True, index=True)
    room_id = Column(Integer, ForeignKey("rooms.id"))
    bed_number = Column(String)
    is_occupied = Column(Boolean, default=False)
    
    room = relationship("Room")

class Admission(Base):
    __tablename__ = "admissions"
    
    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("patients.id"))
    bed_id = Column(Integer, ForeignKey("beds.id"))
    admission_date = Column(DateTime, default=datetime.datetime.utcnow)
    discharge_date = Column(DateTime, nullable=True)
    status = Column(String, default="Admitted") # Admitted, Discharged
    
    patient = relationship("Patient")
    bed = relationship("Bed")

class Billing(Base):
    __tablename__ = "billing"
    
    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("patients.id"))
    admission_id = Column(Integer, ForeignKey("admissions.id"), nullable=True)
    total_amount = Column(Integer)
    status = Column(String, default="Pending") # Pending, Paid, Partially Paid
    invoice_date = Column(DateTime, default=datetime.datetime.utcnow)
    
    patient = relationship("Patient")
    admission = relationship("Admission")

class Medicine(Base):
    __tablename__ = "medicines"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    category = Column(String)
    stock_quantity = Column(Integer, default=0)
    unit_price = Column(Integer)
    expiry_date = Column(DateTime)

class Prescription(Base):
    __tablename__ = "prescriptions"
    
    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("patients.id"))
    doctor_id = Column(Integer, ForeignKey("doctors.id"))
    medicine_id = Column(Integer, ForeignKey("medicines.id"))
    dosage = Column(String)
    date_prescribed = Column(DateTime, default=datetime.datetime.utcnow)
    
    patient = relationship("Patient")
    doctor = relationship("Doctor")
    medicine = relationship("Medicine")

class LabTest(Base):
    __tablename__ = "lab_tests"
    
    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("patients.id"))
    doctor_id = Column(Integer, ForeignKey("doctors.id"))
    test_name = Column(String)
    test_date = Column(DateTime, default=datetime.datetime.utcnow)
    result = Column(String, nullable=True)
    status = Column(String, default="Pending") # Pending, Completed
    
    patient = relationship("Patient")
    doctor = relationship("Doctor")
