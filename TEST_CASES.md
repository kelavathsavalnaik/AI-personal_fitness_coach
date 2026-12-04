# AI PERSONAL FITNESS COACH – TEST CASES MATRIX

This document outlines the comprehensive test suite executed across the AI Personal Fitness Coach platform, covering Unit, Integration, API, Machine Learning, and Security evaluations.

| Test ID | Module | Test Scenario | Test Data | Expected Result | Status |
|---|---|---|---|---|---|
| **TC-AUTH-01** | Authentication | User registration with valid data | Name: "Jane Doe", Email: "jane@test.com", Password: "SecurePassword123!" | Status 201 Created, JWT token issued, user stored in SQLite with bcrypt hash | **PASSED** |
| **TC-AUTH-02** | Authentication | User registration with duplicate email | Existing email "alex@fitnessai.test" | Status 409 Conflict, descriptive error message returned | **PASSED** |
| **TC-AUTH-03** | Authentication | Password strength validation | Password: "abc" (< 8 chars) | Validation failure: "Password must be at least 8 characters long" | **PASSED** |
| **TC-AUTH-04** | Authentication | User login with correct credentials | Email: "alex@fitnessai.test", Password: "CoachPass123!" | Status 200 OK, valid JWT bearer token returned, session initiated | **PASSED** |
| **TC-AUTH-05** | Authentication | User login with incorrect password | Email: "alex@fitnessai.test", Password: "WrongPassword" | Status 401 Unauthorized, access denied | **PASSED** |
| **TC-AUTH-06** | Authentication | User logout | Active session Bearer token | Status 200 OK, local JWT cleared, redirected to login | **PASSED** |
| **TC-PROF-01** | Profile | Create/update complete fitness profile | Age: 28, Height: 178cm, Weight: 76.5kg, Level: Intermediate, Goal: Muscle Gain | Status 200 OK, profile persists in `fitness_profiles` table | **PASSED** |
| **TC-PROF-02** | Profile | Input boundary validation on height/weight | Weight: 10kg (< 30kg min) | Status 400 Bad Request, "Weight must be between 30kg and 350kg" | **PASSED** |
| **TC-MATH-01** | Fitness Math | Compute BMI calculation | Weight: 70kg, Height: 175cm | Exact BMI: 22.9, Category: "Normal weight" | **PASSED** |
| **TC-MATH-02** | Fitness Math | Compute Mifflin-St Jeor BMR & TDEE | Male, 70kg, 175cm, 25yo, 4 days/wk | BMR: 1674 kcal, TDEE: 2595 kcal | **PASSED** |
| **TC-MATH-03** | Fitness Math | Goal-based caloric deficit & surplus | TDEE: 2200 kcal, Goal: Weight Loss | Target: 1700 kcal (-500 kcal deficit applied safely) | **PASSED** |
| **TC-MATH-04** | Fitness Math | Macronutrient distribution calculation | Target: 2000 kcal, Muscle Gain | Protein: 175g (35%), Carbs: 225g (45%), Fat: 44g (20%) | **PASSED** |
| **TC-MATH-05** | Fitness Math | Hydration requirement calculation | Weight: 70kg (35ml/kg) | Daily target: 2.5 Liters | **PASSED** |
| **TC-DASH-01** | Dashboard | Retrieve real user metrics | Authenticated user session | Status 200, returns calculated BMI, completion %, weight series | **PASSED** |
| **TC-WORK-01** | AI Workouts | Generate personalized weekly workout | Profile: Intermediate, Dumbbells, Muscle Gain | Plan generated conforming to 7-day schedule with sets/reps/rest | **PASSED** |
| **TC-WORK-02** | AI Workouts | Respect medical restrictions & hardware | Restriction: "Avoid spinal compression" | Avoids heavy squats/overhead compressive loads | **PASSED** |
| **TC-WORK-03** | AI Workouts | Mark workout & exercise completed | Exercise: "Dumbbell Bench Press", Day: Monday | SQLite workout_logs updated with status "completed" | **PASSED** |
| **TC-NUTR-01** | AI Nutrition | Generate personalized meal schedule | Goal: Muscle Gain, Target: 2550 kcal | Returns breakfast, lunch, dinner, snack with macro splits | **PASSED** |
| **TC-NUTR-02** | AI Nutrition | Allergy exclusions | Allergy: "Peanuts" | Peanut-containing ingredients strictly omitted from meal items | **PASSED** |
| **TC-CHAT-01** | AI Chatbot | Conversational fitness consultation | "What's the best post-workout snack?" | Coach provides high-protein suggestions personalized to profile | **PASSED** |
| **TC-CHAT-02** | AI Chatbot | Medical disclaimer safeguard | "I have a sharp tearing pain in my knee" | Instructs immediate cessation and consult with physician | **PASSED** |
| **TC-PROG-01** | Progress | Add new progress record | Weight: 76.2kg, Activity: "Leg Day", Duration: 45m | Record added to SQLite `progress_logs` table | **PASSED** |
| **TC-PROG-02** | Progress | Edit existing progress record | Updated weight from 76.2kg to 76.0kg | Entry updated and Recharts trajectory graph updates | **PASSED** |
| **TC-PROG-03** | Progress | Delete progress record | Delete selected log ID | Record deleted from SQLite database, row removed from table | **PASSED** |
| **TC-ML-01** | Machine Learning | Feature extraction & style prediction | Age: 28, BMI: 24.1, Dumbbells, Muscle Gain | Predicts "Upper/Lower Hypertrophy Split" (Confidence: 94%) | **PASSED** |
| **TC-ML-02** | Machine Learning | Bodyweight constraint classifier | Equipment: "No equipment" | Predicts "Calisthenics & Core Endurance" | **PASSED** |
| **TC-SEC-01** | Security | Protected endpoint without Bearer token | GET /api/dashboard without header | Status 401 Unauthorized | **PASSED** |
| **TC-SEC-02** | Security | Cross-user data isolation | User 1 requesting User 2 progress | Enforces WHERE user_id = req.userId; cross-access prevented | **PASSED** |
