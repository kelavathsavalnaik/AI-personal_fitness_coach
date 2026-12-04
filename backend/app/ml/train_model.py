"""
AI Personal Fitness Coach - Machine Learning Module
Uses Scikit-learn to train a Random Forest / KNN multi-class model
to recommend workout styles and exercise configurations based on user biometrics.
"""

import os
import joblib
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import classification_report, accuracy_score

DATA_DIR = os.path.dirname(os.path.abspath(__file__))

def create_synthetic_educational_dataset(n_samples: int = 1200) -> pd.DataFrame:
    """
    Generates a structured educational dataset representing diverse athlete biometrics
    and mapped workout style archetypes.
    """
    np.random.seed(42)
    
    # 0: Upper/Lower Hypertrophy, 1: Full-Body Functional Strength, 2: HIIT Metabolic Conditioning, 3: Calisthenics & Core, 4: Low-Impact Mobility
    data = []
    
    for _ in range(n_samples):
        age = np.random.randint(18, 65)
        weight = np.random.uniform(50.0, 115.0)
        height = np.random.uniform(150.0, 200.0)
        bmi = weight / ((height / 100) ** 2)
        
        # Categorical choices
        level = np.random.choice([0, 1, 2], p=[0.4, 0.4, 0.2]) # Beginner, Intermediate, Advanced
        goal = np.random.choice([0, 1, 2, 3, 4, 5]) # Weight Loss, Fat Loss, General Fitness, Endurance, Muscle Gain, Strength
        equipment = np.random.choice([0, 1, 2, 3, 4], p=[0.25, 0.15, 0.35, 0.15, 0.1]) # No equip, Bands, Dumbbells, Gym, Full gym
        duration = np.random.choice([30, 45, 60], p=[0.3, 0.5, 0.2])
        
        # Supervised labeling logic simulating sports science ground truth
        if goal in [4, 5] and equipment >= 2: # Muscle gain / Strength with weights
            target_class = 0 # Upper/Lower Hypertrophy
        elif equipment == 0: # No equipment available
            target_class = 3 # Calisthenics & Core
        elif goal in [0, 1] or duration == 30: # Weight / Fat loss or short duration
            target_class = 2 # HIIT Metabolic Conditioning
        elif age > 55 or bmi > 32:
            target_class = 4 # Low-Impact Mobility
        else:
            target_class = 1 # Full-Body Functional Strength
            
        data.append({
            "age": age,
            "weight": weight,
            "height": height,
            "bmi": round(bmi, 2),
            "level": level,
            "goal": goal,
            "equipment": equipment,
            "duration": duration,
            "target_style": target_class
        })
        
    df = pd.DataFrame(data)
    csv_path = os.path.join(DATA_DIR, "exercises_dataset.csv")
    df.to_csv(csv_path, index=False)
    print(f"Dataset saved to {csv_path} with {len(df)} samples.")
    return df

def train_and_export_model():
    df = create_synthetic_educational_dataset(1500)
    
    feature_cols = ["age", "weight", "height", "bmi", "level", "goal", "equipment", "duration"]
    X = df[feature_cols]
    y = df["target_style"]
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
    
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)
    
    clf = RandomForestClassifier(n_estimators=100, max_depth=8, random_state=42)
    clf.fit(X_train_scaled, y_train)
    
    y_pred = clf.predict(X_test_scaled)
    acc = accuracy_score(y_test, y_pred)
    print(f"Model Training Complete. Test Accuracy: {acc * 100:.2f}%")
    print("\nClassification Report:\n", classification_report(y_test, y_pred))
    
    # Export artifacts
    model_path = os.path.join(DATA_DIR, "fitness_recommender.joblib")
    scaler_path = os.path.join(DATA_DIR, "feature_scaler.joblib")
    
    joblib.dump(clf, model_path)
    joblib.dump(scaler, scaler_path)
    print(f"Model saved to {model_path}")
    print(f"Scaler saved to {scaler_path}")

if __name__ == "__main__":
    train_and_export_model()
