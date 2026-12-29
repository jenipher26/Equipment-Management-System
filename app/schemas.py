from pydantic import BaseModel, ConfigDict, EmailStr
from typing import Optional
from pydantic import BaseModel

class UserCreate(BaseModel):
    full_name: str
    email: EmailStr
    password: str
    role: str = "Staff"
    department: Optional[str] = None

class EquipmentCreate(BaseModel):
    name: str
    category: str
    serial_number: str
    description: Optional[str] = None
    status: str = "Available"


class EquipmentResponse(BaseModel):
    id: int
    name: str
    category: str
    serial_number: str
    description: Optional[str] = None
    status: str

    model_config = ConfigDict(from_attributes=True)


class UserResponse(BaseModel):
    id: int
    full_name: str
    email: EmailStr
    role: str
    department: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)


class UserLogin(BaseModel):
    full_name: str
    password: str  

class PasswordChange(BaseModel):
    current_password: str
    new_password: str
    confirm_password: str

class ProfileUpdate(BaseModel):
    first_name: str
    surname: str = ""
    email: EmailStr
    department: Optional[str] = None

   