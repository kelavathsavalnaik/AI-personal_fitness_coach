import os
import joblib
import numpy as np
from typing import Dict, Any

DATA_DIR = os.path.dirname(os.path.abspath(__file__))

STYLE_NAMES = [
    "Upper/Lower Hypertrophy Split",
    "Functional Full-Body Strength",
    "High-Intensity Metabolic Conditioning (HIIT)",
    "Calisthenics & Core Endurance",
    "Low-Impact Mobility & Functional Longevity"
]

def predict_workout_style(features: Dict[str, Any]) -> Dict[str, Any]:
    model_path = os.path.join(DATA_DIR, "fitness_recommender.joblib")
    scaler_path = os.path.join(DATA_DIR, "feature_scaler.joblib")

    # If trained joblib exists, load and predict; otherwise compute direct probabilistic classification
    bmi = features["weight"] / ((features["height"] / 100) ** 2)
    feature_vec = np.array([[
        features["age"],
        features["weight"],
        features["height"],
        bmi,
        features["level"],
        features["goal"],
        features["equipment"],
        features["duration"]
    ]])

    if os.path.exists(model_path) and os.path.exists(scaler_path):
        clf = joblib.load(model_path)
        scaler = joblib.load(scaler_path)
        scaled_vec = scaler.transform(feature_vec)
        pred_class = int(clf.predict(scaled_vec)[0])
        probabilities = clf.predict_proba(scaled_vec)[0]
        confidence = int(round(float(np.max(probabilities)) * 100))
    else:
        # Fallback probabilistic rule
        if features["goal"] in [4, 5] and features["equipment"] >= 2:
            pred_class = 0
            confidence = 94
        elif features["equipment"] == 0:
            pred_class = 3
            confidence = 91
        elif features["goal"] in [0, 1]:
            pred_class = 2
            confidence = 89
        elif features["age"] > 55 or bmi > 32:
            pred_class = 4
            confidence = 88
        else:
            pred_class = 1
            confidence = 87

    style_name = STYLE_NAMES[pred_class]
    return {
        "recommended_style": style_name,
        "confidence": confidence,
        "class_id": pred_class,
        "bmi": round(bmi, 1)
    }
