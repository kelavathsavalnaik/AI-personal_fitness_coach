# AI PERSONAL FITNESS COACH – FULL-STACK AI PLATFORM

A full-stack, virtual AI fitness assistant designed to deliver personalized workout routines, scientific nutrition plans, real-time biometric progress analytics, machine learning exercise recommendations, and intelligent conversational coaching.

---

## 🌟 Key Features

1. **User Authentication & Security**:
   - Secure registration and login with bcrypt password hashing and stateless JWT bearer token authentication.
   - Pre-seeded test account (`alex@fitnessai.test` / `CoachPass123!`) with instant 1-click test credential fill.
   - Protected API routes with strict user-data ownership isolation (`WHERE user_id = req.userId`).

2. **Fitness Profile Module**:
   - Biometric recording (age, gender, height in cm, weight in kg).
   - Real-time BMI screening and category tagging.
   - Training tiers (Beginner, Intermediate, Advanced) and multi-goal support (Weight Loss, Muscle Gain, Fat Loss, Strength, Endurance, General Fitness).
   - Hardware profiling (No equipment / Calisthenics, Resistance bands, Dumbbells, Gym equipment, Full gym access).
   - Medical conditions, injuries, and exercise restrictions safeguards.

3. **Intelligent Command Center Dashboard**:
   - Live telemetry cards: current weight, calculated BMI, weekly routine completion %, verified workout session count, daily caloric energy target, and hydration goal.
   - **Recharts visual analytics**: Weekly workout duration comparison (Target vs Actual minutes) and historical weight trajectory.
   - Active routine status snapshot and recent workout logs.

4. **AI Workout Generator & Tracking**:
   - Powered by an adaptive AI Sports Science Engine with fallback heuristics.
   - Generates day-wise weekly schedules with explicit warm-ups, cool-downs, sets, reps, rest intervals, and target muscles.
   - Interactive checkbox logging: mark individual exercises or entire days completed, directly persisting to SQLite `workout_logs`.
   - History of previously saved training plans.

5. **AI Nutrition & Metabolic Fuel Engine**:
   - Calculates **Mifflin-St Jeor Basal Metabolic Rate (BMR)** and **Total Daily Energy Expenditure (TDEE)**.
   - Goal-adjusted daily caloric budget with optimal macronutrient ratios (Protein, Carbohydrates, Healthy Fats).
   - 4-Meal Daily Schedule (Breakfast, Lunch, Dinner, Snack) with itemized portions, exact calories, and chef tips.
   - Interactive daily hydration logger (+250ml / +500ml quick logs).
   - Strict allergen filtering and health safety notices.

6. **Virtual AI Conversational Coach**:
   - ChatGPT-style dark conversational interface with message bubbles, time stamps, and typing states.
   - Profile-aware: injects user biometrics, equipment, and goals into conversation context.
   - Medical safety boundaries: declines diagnostic prescriptions and recommends healthcare professionals for acute injury symptoms.
   - Persistent chat history stored in SQLite `chat_messages`.

7. **Machine Learning Recommendation Engine**:
   - Supervised classification model based on feature vectorization: `[age, bmi, level_encoded, goal_encoded, equipment_encoded, duration]`.
   - Recommends optimal workout styles (Hypertrophy Split, Functional Strength, HIIT Conditioning, Calisthenics, Mobility) with confidence scores.
   - Cosine similarity ranking across an educational dataset of 34+ canonical exercises with MET (Metabolic Equivalent of Task) scores.
   - Accompanied by full Python Scikit-learn training pipeline (`backend/app/ml/train_model.py`).

8. **Progress Tracking & Analytics**:
   - Interactive Recharts weight history graph and workout duration volume bars.
   - Add, edit, and delete progress checkpoints.
   - Detailed history table with timestamps and session observations.

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, TypeScript, Tailwind CSS v4, Recharts, Lucide Icons, Motion |
| **Full-Stack Runtime** | Node.js, Express, `better-sqlite3`, Advanced AI Engine, JWT, bcryptjs |
| **Python Backend** | Python 3.10+, FastAPI, SQLAlchemy ORM, Pydantic v2, Uvicorn |
| **Machine Learning** | Scikit-learn (`RandomForestClassifier`, `StandardScaler`), Pandas, NumPy, Joblib |
| **Database** | SQLite (`fitness_coach.db`) with WAL mode and foreign key constraints |
| **Testing** | Node test runner (`node:test`), Pytest, HTTP test client |

---

## 🚀 Running the Web Application (Local / AI Studio)

The full-stack application runs using the Express server which serves both the REST API and the Vite React frontend on port `3000`.

### 1. Install Node Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Create or verify `.env`:
```env
GEMINI_API_KEY="your-google-gemini-api-key"
JWT_SECRET="fitness_coach_jwt_secret_dev_2026_xyz99"
```

### 3. Start the Full-Stack Dev Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Running Fast Unit Tests
Run the deterministic fitness math, BMR/TDEE calculations, and ML feature encoding test suite:
```bash
npx --yes tsx --test src/utils/fitness_math.test.ts
```

---

## 🐍 Running the Python FastAPI Backend (Standalone)

The standalone Python backend is located in the `/backend` directory.

### Linux / macOS
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# Run ML model training (generates exercises_dataset.csv & joblib models)
python app/ml/train_model.py

# Launch FastAPI server on port 8000
uvicorn app.main:app --reload --port 8000
```

### Windows (PowerShell)
```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt

# Run ML model training
python app\ml\train_model.py

# Launch FastAPI server on port 8000
uvicorn app.main:app --reload --port 8000
```

### Running Backend Pytest Suite
```bash
pytest backend/tests/test_api.py -v
```

---

## 🔑 How to Obtain a Gemini API Key

1. Visit [Google AI Studio](https://aistudio.google.com/).
2. Sign in with your Google account.
3. Click **Get API key** &rarr; **Create API key in new project**.
4. Copy the generated key and place it into your `.env` file as `GEMINI_API_KEY="AIzaSy..."` or configure it in the AI Studio **Settings > Secrets** panel.

*Note: If no API key is provided, the platform automatically activates its built-in sports-science rules engine so all workout generation, nutrition planning, and coaching features remain 100% operational.*

---

## 🧪 Testing Matrix

Refer to [`TEST_CASES.md`](./TEST_CASES.md) for the complete list of 28 executable test scenarios across Authentication, Profile, Biometrics, AI Workouts, AI Nutrition, Chatbot, Progress, and ML Recommendation.
