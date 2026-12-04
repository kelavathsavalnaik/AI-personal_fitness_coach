from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List, Dict, Any
from datetime import datetime

class UserBase(BaseModel):
    name: str
    email: EmailStr

class UserRegister(UserBase):
    password: str
    confirm_password: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(UserBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True

class TokenResponse(BaseModel):
    token: str
    user: UserResponse
    message: str

class FitnessProfileBase(BaseModel):
    full_name: str
    age: int = Field(..., ge=12, le=120)
    gender: str
    height: float = Field(..., ge=90.0, le=260.0)
    weight: float = Field(..., ge=30.0, le=350.0)
    fitness_level: str
    fitness_goal: str
    medical_conditions: Optional[str] = ""
    exercise_restrictions: Optional[str] = ""
    equipment: str
    workout_duration: str
    workout_frequency: str
    dietary_preferences: Optional[str] = "Standard Balanced"
    food_allergies: Optional[str] = "None"

class FitnessProfileCreate(FitnessProfileBase):
    pass

class FitnessProfileResponse(FitnessProfileBase):
    id: int
    user_id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class WorkoutGenerateRequest(BaseModel):
    customNotes: Optional[str] = None

class WorkoutLogCreate(BaseModel):
    workout_plan_id: Optional[int] = None
    exercise_name: str
    sets: int
    repetitions: str
    duration: int
    completion_status: str
    workout_date: Optional[str] = None
    notes: Optional[str] = ""

class ProgressLogCreate(BaseModel):
    weight: float
    activity: str
    workout_duration: int
    notes: Optional[str] = ""
    recorded_at: Optional[str] = None

class ChatMessageCreate(BaseModel):
    message: str
    conversation_id: Optional[str] = "default"
