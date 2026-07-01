from pydantic import BaseModel, EmailStr
from typing import Optional

class UserBase(BaseModel):
    email: EmailStr
    role: str

class UserCreate(UserBase):
    password: str

class UserResponse(UserBase):
    id: int
    is_active: bool

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None
    role: Optional[str] = None

from datetime import datetime

class PatientBase(BaseModel):
    first_name: str
    last_name: str
    date_of_birth: datetime
    blood_group: str
    contact_number: str
    address: str

class PatientCreate(PatientBase):
    pass

class PatientResponse(PatientBase):
    id: int
    user_id: int

    class Config:
        from_attributes = True

class DoctorBase(BaseModel):
    first_name: str
    last_name: str
    specialization: str
    consultation_fee: int

class DoctorCreate(DoctorBase):
    department_id: int

class DoctorResponse(DoctorBase):
    id: int
    user_id: int
    department_id: int

    class Config:
        from_attributes = True

class AppointmentBase(BaseModel):
    appointment_date: datetime
    notes: Optional[str] = None

class AppointmentCreate(AppointmentBase):
    doctor_id: int

class AppointmentResponse(AppointmentBase):
    id: int
    patient_id: int
    doctor_id: int
    status: str

    class Config:
        from_attributes = True

class RoomBase(BaseModel):
    room_number: str
    room_type: str

class BedBase(BaseModel):
    bed_number: str
    is_occupied: bool = False

class BedCreate(BedBase):
    room_id: int

class BedResponse(BedBase):
    id: int
    room_id: int

    class Config:
        from_attributes = True

class AdmissionBase(BaseModel):
    status: str = "Admitted"

class AdmissionCreate(AdmissionBase):
    patient_id: int
    bed_id: int

class AdmissionResponse(AdmissionBase):
    id: int
    patient_id: int
    bed_id: int
    admission_date: datetime
    discharge_date: Optional[datetime]

    class Config:
        from_attributes = True

class BillingBase(BaseModel):
    total_amount: int
    status: str = "Pending"

class BillingCreate(BillingBase):
    patient_id: int
    admission_id: Optional[int] = None

class BillingResponse(BillingBase):
    id: int
    patient_id: int
    admission_id: Optional[int]
    invoice_date: datetime

    class Config:
        from_attributes = True

class MedicineBase(BaseModel):
    name: str
    category: str
    stock_quantity: int
    unit_price: int
    expiry_date: datetime

class MedicineCreate(MedicineBase):
    pass

class MedicineResponse(MedicineBase):
    id: int

    class Config:
        from_attributes = True

class PrescriptionBase(BaseModel):
    dosage: str

class PrescriptionCreate(PrescriptionBase):
    patient_id: int
    doctor_id: int
    medicine_id: int

class PrescriptionResponse(PrescriptionBase):
    id: int
    patient_id: int
    doctor_id: int
    medicine_id: int
    date_prescribed: datetime

    class Config:
        from_attributes = True

class LabTestBase(BaseModel):
    test_name: str
    result: Optional[str] = None
    status: str = "Pending"

class LabTestCreate(LabTestBase):
    patient_id: int
    doctor_id: int

class LabTestResponse(LabTestBase):
    id: int
    patient_id: int
    doctor_id: int
    test_date: datetime

    class Config:
        from_attributes = True
