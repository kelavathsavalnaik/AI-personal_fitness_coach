from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from datetime import datetime
from ..database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    profile = relationship("FitnessProfile", back_populates="user", uselist=False)
    workout_plans = relationship("WorkoutPlan", back_populates="user")
    workout_logs = relationship("WorkoutLog", back_populates="user")
    nutrition_plans = relationship("NutritionPlan", back_populates="user")
    progress_logs = relationship("ProgressLog", back_populates="user")
    chat_messages = relationship("ChatMessage", back_populates="user")

class FitnessProfile(Base):
    __tablename__ = "fitness_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    full_name = Column(String, nullable=False)
    age = Column(Integer, nullable=False)
    gender = Column(String, nullable=False)
    height = Column(Float, nullable=False)
    weight = Column(Float, nullable=False)
    fitness_level = Column(String, nullable=False)
    fitness_goal = Column(String, nullable=False)
    medical_conditions = Column(Text, default="")
    exercise_restrictions = Column(Text, default="")
    equipment = Column(String, nullable=False)
    workout_duration = Column(String, nullable=False)
    workout_frequency = Column(String, nullable=False)
    dietary_preferences = Column(String, default="Standard Balanced")
    food_allergies = Column(String, default="None")
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="profile")

class WorkoutPlan(Base):
    __tablename__ = "workout_plans"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    plan_name = Column(String, nullable=False)
    fitness_goal = Column(String, nullable=False)
    fitness_level = Column(String, nullable=False)
    workout_data = Column(Text, nullable=False)
    status = Column(String, default="active")
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="workout_plans")

class WorkoutLog(Base):
    __tablename__ = "workout_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    workout_plan_id = Column(Integer, ForeignKey("workout_plans.id", ondelete="SET NULL"), nullable=True)
    exercise_name = Column(String, nullable=False)
    sets = Column(Integer, nullable=False)
    repetitions = Column(String, nullable=False)
    duration = Column(Integer, nullable=False)
    completion_status = Column(String, nullable=False)
    workout_date = Column(String, nullable=False)
    notes = Column(Text, default="")

    user = relationship("User", back_populates="workout_logs")

class NutritionPlan(Base):
    __tablename__ = "nutrition_plans"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    plan_name = Column(String, nullable=False)
    bmi = Column(Float, nullable=False)
    bmi_category = Column(String, nullable=False)
    daily_calories = Column(Integer, nullable=False)
    water_intake_liters = Column(Float, nullable=False)
    meal_data = Column(Text, nullable=False)
    tips = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="nutrition_plans")

class ProgressLog(Base):
    __tablename__ = "progress_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    weight = Column(Float, nullable=False)
    activity = Column(String, nullable=False)
    workout_duration = Column(Integer, nullable=False)
    notes = Column(Text, default="")
    recorded_at = Column(String, nullable=False)

    user = relationship("User", back_populates="progress_logs")

class ChatMessage(Base):
    __tablename__ = "chat_messages"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    conversation_id = Column(String, index=True, nullable=False)
    role = Column(String, nullable=False)
    message = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="chat_messages")
