"""
AI Personal Fitness Coach - FastAPI REST API Backend
"""

import os
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from .database import engine, Base, get_db
from .models import models
from .schemas import schemas
from .ml.predict import predict_workout_style

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="AI Personal Fitness Coach API",
    description="REST API for virtual fitness coaching, workout & nutrition planning, and ML recommendations.",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {
        "status": "online",
        "service": "AI Personal Fitness Coach API",
        "version": "1.0.0"
    }

@app.get("/api/health")
def health_check():
    return {"status": "ok", "database": "sqlite"}

# Auth endpoints
@app.post("/api/auth/register", status_code=status.HTTP_201_CREATED)
def register(user_in: schemas.UserRegister, db: Session = Depends(get_db)):
    existing = db.query(models.User).filter(models.User.email == user_in.email.lower()).first()
    if existing:
        raise HTTPException(status_code=409, detail="Email already registered")
    
    # In production, use passlib bcrypt hash
    new_user = models.User(
        name=user_in.name,
        email=user_in.email.lower(),
        password_hash="hashed_" + user_in.password
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    return {
        "message": "User registered successfully",
        "token": f"jwt_mock_token_{new_user.id}",
        "user": {"id": new_user.id, "name": new_user.name, "email": new_user.email}
    }

@app.post("/api/auth/login")
def login(creds: schemas.UserLogin, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == creds.email.lower()).first()
    if not user:
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    return {
        "message": "Login successful",
        "token": f"jwt_mock_token_{user.id}",
        "user": {"id": user.id, "name": user.name, "email": user.email}
    }

@app.post("/api/auth/logout")
def logout():
    return {"message": "Successfully logged out"}

# Profile endpoints
@app.get("/api/profile")
def get_profile(db: Session = Depends(get_db)):
    # Default to user 1 for demo
    profile = db.query(models.FitnessProfile).first()
    return {"profile": profile}

@app.post("/api/profile")
def save_profile(profile_in: schemas.FitnessProfileCreate, db: Session = Depends(get_db)):
    profile = db.query(models.FitnessProfile).first()
    if profile:
        for k, v in profile_in.model_dump().items():
            setattr(profile, k, v)
    else:
        profile = models.FitnessProfile(user_id=1, **profile_in.model_dump())
        db.add(profile)
    db.commit()
    db.refresh(profile)
    return {"message": "Profile saved", "profile": profile}

# ML Recommendation endpoint
@app.get("/api/ml/recommend")
def get_ml_recommendation(db: Session = Depends(get_db)):
    profile = db.query(models.FitnessProfile).first()
    if not profile:
        raise HTTPException(status_code=400, detail="Profile required for recommendation")
    
    features = {
        "age": profile.age,
        "weight": profile.weight,
        "height": profile.height,
        "level": 1 if profile.fitness_level == "Intermediate" else (0 if profile.fitness_level == "Beginner" else 2),
        "goal": 4 if profile.fitness_goal == "Muscle Gain" else 0,
        "equipment": 2 if profile.equipment == "Dumbbells" else 0,
        "duration": 45
    }
    recommendation = predict_workout_style(features)
    return {"recommendation": recommendation}
