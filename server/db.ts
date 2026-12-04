import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';
import path from 'path';

const DB_PATH = path.resolve(process.cwd(), 'fitness_coach.db');
export const db = new Database(DB_PATH);

// Enable WAL mode and foreign keys for performance and consistency
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS fitness_profiles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER UNIQUE NOT NULL,
      full_name TEXT NOT NULL,
      age INTEGER NOT NULL,
      gender TEXT NOT NULL,
      height REAL NOT NULL,
      weight REAL NOT NULL,
      fitness_level TEXT NOT NULL,
      fitness_goal TEXT NOT NULL,
      medical_conditions TEXT DEFAULT '',
      exercise_restrictions TEXT DEFAULT '',
      equipment TEXT NOT NULL,
      workout_duration TEXT NOT NULL,
      workout_frequency TEXT NOT NULL,
      dietary_preferences TEXT DEFAULT 'Standard Balanced',
      food_allergies TEXT DEFAULT 'None',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS workout_plans (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      plan_name TEXT NOT NULL,
      fitness_goal TEXT NOT NULL,
      fitness_level TEXT NOT NULL,
      workout_data TEXT NOT NULL,
      status TEXT DEFAULT 'active',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS workout_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      workout_plan_id INTEGER,
      exercise_name TEXT NOT NULL,
      sets INTEGER NOT NULL,
      repetitions TEXT NOT NULL,
      duration INTEGER NOT NULL,
      completion_status TEXT NOT NULL,
      workout_date TEXT NOT NULL,
      notes TEXT DEFAULT '',
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (workout_plan_id) REFERENCES workout_plans(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS nutrition_plans (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      plan_name TEXT NOT NULL,
      bmi REAL NOT NULL,
      bmi_category TEXT NOT NULL,
      daily_calories INTEGER NOT NULL,
      water_intake_liters REAL NOT NULL,
      meal_data TEXT NOT NULL,
      tips TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS progress_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      weight REAL NOT NULL,
      activity TEXT NOT NULL,
      workout_duration INTEGER NOT NULL,
      notes TEXT DEFAULT '',
      recorded_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS chat_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      conversation_id TEXT NOT NULL,
      role TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS user_settings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER UNIQUE NOT NULL,
      theme TEXT DEFAULT 'dark',
      email_notifications INTEGER DEFAULT 1,
      workout_reminders INTEGER DEFAULT 1,
      weekly_summary INTEGER DEFAULT 1,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  seedDemoUserIfEmpty();
}

function seedDemoUserIfEmpty() {
  const existingUser = db.prepare('SELECT id FROM users WHERE email = ?').get('alex@fitnessai.test');
  if (existingUser) return;

  const demoPassHash = bcrypt.hashSync('CoachPass123!', 10);
  const insertUser = db.prepare(
    'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)'
  );
  const userResult = insertUser.run('Alex Morgan', 'alex@fitnessai.test', demoPassHash);
  const userId = Number(userResult.lastInsertRowid);

  // Profile
  db.prepare(`
    INSERT INTO fitness_profiles (
      user_id, full_name, age, gender, height, weight,
      fitness_level, fitness_goal, medical_conditions, exercise_restrictions,
      equipment, workout_duration, workout_frequency, dietary_preferences, food_allergies
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    userId,
    'Alex Morgan',
    28,
    'Male',
    178,
    76.5,
    'Intermediate',
    'Muscle Gain',
    'Mild lower back stiffness in mornings',
    'Avoid heavy spinal compression without warm-up',
    'Dumbbells',
    '45 minutes',
    '4 days per week',
    'High protein, Mediterranean',
    'None'
  );

  // Settings
  db.prepare(`
    INSERT INTO user_settings (user_id, theme, email_notifications, workout_reminders, weekly_summary)
    VALUES (?, 'dark', 1, 1, 1)
  `).run(userId);

  // Seed sample Workout Plan
  const sampleSchedule = [
    {
      day: 'Monday',
      title: 'Upper Body Hypertrophy',
      focus: 'Chest, Shoulders & Triceps',
      is_rest: false,
      warmup: ['Arm Circles (2 mins)', 'Band Pull-Aparts (2 mins)', 'Push-up Walkouts (3 mins)'],
      exercises: [
        { name: 'Dumbbell Bench Press', sets: 4, reps: '8-10', rest: '90s', target_muscle: 'Chest', equipment: 'Dumbbells', completed: true },
        { name: 'Incline Dumbbell Flyes', sets: 3, reps: '10-12', rest: '60s', target_muscle: 'Upper Chest', equipment: 'Dumbbells', completed: true },
        { name: 'Dumbbell Overhead Shoulder Press', sets: 3, reps: '10', rest: '75s', target_muscle: 'Deltoids', equipment: 'Dumbbells', completed: true },
        { name: 'Overhead Tricep Extension', sets: 3, reps: '12', rest: '60s', target_muscle: 'Triceps', equipment: 'Dumbbells', completed: false }
      ],
      cooldown: ['Chest Wall Stretch (2 mins)', 'Overhead Triceps Stretch (2 mins)'],
      estimated_minutes: 45,
      completed: true
    },
    {
      day: 'Tuesday',
      title: 'Lower Body & Core Power',
      focus: 'Quads, Hamstrings & Abs',
      is_rest: false,
      warmup: ['Leg Swings (2 mins)', 'Bodyweight Air Squats (15 reps)', 'Glute Bridges (15 reps)'],
      exercises: [
        { name: 'Goblet Squats', sets: 4, reps: '10-12', rest: '90s', target_muscle: 'Quads & Glutes', equipment: 'Dumbbells', completed: true },
        { name: 'Dumbbell Romanian Deadlifts', sets: 3, reps: '10', rest: '90s', target_muscle: 'Hamstrings', equipment: 'Dumbbells', completed: true },
        { name: 'Walking Dumbbell Lunges', sets: 3, reps: '12 per leg', rest: '60s', target_muscle: 'Legs', equipment: 'Dumbbells', completed: false },
        { name: 'Plank Hold', sets: 3, reps: '45 seconds', rest: '45s', target_muscle: 'Core', equipment: 'No equipment', completed: true }
      ],
      cooldown: ['Hamstring Stretch (2 mins)', 'Quad Stretch (2 mins)', "Child's Pose (2 mins)"],
      estimated_minutes: 45,
      completed: true
    },
    {
      day: 'Wednesday',
      title: 'Active Recovery & Mobility',
      focus: 'Cardio & Joint Flow',
      is_rest: true,
      warmup: ['Cat-Cow Stretch (3 mins)'],
      exercises: [
        { name: 'Brisk Incline Walking', sets: 1, reps: '25 mins', rest: '0s', target_muscle: 'Cardiovascular', equipment: 'No equipment', completed: true },
        { name: 'Full Body Mobility Flow', sets: 1, reps: '15 mins', rest: '0s', target_muscle: 'Mobility', equipment: 'No equipment', completed: true }
      ],
      cooldown: ['Deep Breathing & Foam Rolling (5 mins)'],
      estimated_minutes: 40,
      completed: true
    },
    {
      day: 'Thursday',
      title: 'Back & Biceps Pull Focus',
      focus: 'Lats, Rhomboids & Arms',
      is_rest: false,
      warmup: ['Scapular Retractions (2 mins)', 'Doorway Rows (2 mins)'],
      exercises: [
        { name: 'Dumbbell Bent-Over Row', sets: 4, reps: '8-10', rest: '90s', target_muscle: 'Lats & Mid-Back', equipment: 'Dumbbells', completed: false },
        { name: 'Single-Arm Dumbbell Row', sets: 3, reps: '10 each', rest: '60s', target_muscle: 'Upper Back', equipment: 'Dumbbells', completed: false },
        { name: 'Dumbbell Hammer Curls', sets: 3, reps: '12', rest: '60s', target_muscle: 'Biceps & Forearms', equipment: 'Dumbbells', completed: false },
        { name: 'Rear Delt Flyes', sets: 3, reps: '15', rest: '45s', target_muscle: 'Rear Deltoids', equipment: 'Dumbbells', completed: false }
      ],
      cooldown: ['Lat Stretch against Doorframe (2 mins)', 'Bicep Wall Stretch (2 mins)'],
      estimated_minutes: 45,
      completed: false
    },
    {
      day: 'Friday',
      title: 'Full Body Functional & Conditioning',
      focus: 'Compound Strength & Core',
      is_rest: false,
      warmup: ['Jumping Jacks (2 mins)', 'High Knees (1 min)', 'Arm circles (1 min)'],
      exercises: [
        { name: 'Dumbbell Thrusters (Squat to Press)', sets: 3, reps: '10', rest: '75s', target_muscle: 'Full Body', equipment: 'Dumbbells', completed: false },
        { name: 'Renegade Rows', sets: 3, reps: '8 each side', rest: '60s', target_muscle: 'Back & Core', equipment: 'Dumbbells', completed: false },
        { name: 'Mountain Climbers', sets: 3, reps: '30 seconds', rest: '45s', target_muscle: 'Core & Cardio', equipment: 'No equipment', completed: false },
        { name: 'Farmer Walk Carry', sets: 3, reps: '40 seconds', rest: '60s', target_muscle: 'Grip & Core', equipment: 'Dumbbells', completed: false }
      ],
      cooldown: ['Pigeon Pose (2 mins each)', 'Cobra Stretch (2 mins)'],
      estimated_minutes: 45,
      completed: false
    },
    {
      day: 'Saturday',
      title: 'Rest & Optional Light Outdoor Walk',
      focus: 'Restoration',
      is_rest: true,
      warmup: [],
      exercises: [],
      cooldown: [],
      estimated_minutes: 20,
      completed: false
    },
    {
      day: 'Sunday',
      title: 'Rest & Mental Preparation',
      focus: 'Full Rest & Meal Prep',
      is_rest: true,
      warmup: [],
      exercises: [],
      cooldown: [],
      estimated_minutes: 0,
      completed: false
    }
  ];

  db.prepare(`
    INSERT INTO workout_plans (user_id, plan_name, fitness_goal, fitness_level, workout_data, status)
    VALUES (?, ?, ?, ?, ?, 'active')
  `).run(
    userId,
    '4-Day Lean Muscle & Conditioning Split',
    'Muscle Gain',
    'Intermediate',
    JSON.stringify(sampleSchedule)
  );

  // Seed sample Nutrition Plan
  const sampleMeals = {
    breakfast: {
      name: 'Power Protein Oats & Berry Bowl',
      items: ['80g rolled oats', '1 scoop whey or plant protein', '200ml almond milk', '1 medium banana', '30g crushed walnuts & chia seeds'],
      calories: 560,
      protein_g: 38,
      carbs_g: 68,
      fat_g: 16,
      recipe_tip: 'Simmer oats in milk, fold in protein powder off-heat, top with sliced banana and walnuts.'
    },
    lunch: {
      name: 'Grilled Herb Chicken & Quinoa Energy Bowl',
      items: ['180g grilled chicken breast', '1 cup cooked quinoa', 'Steamed broccoli and roasted bell peppers', '1 tbsp extra virgin olive oil vinaigrette'],
      calories: 640,
      protein_g: 52,
      carbs_g: 58,
      fat_g: 22,
      recipe_tip: 'Season chicken with oregano, garlic, and lemon juice before grilling.'
    },
    snack: {
      name: 'Greek Yogurt & Almond Crunch',
      items: ['200g 0% Greek yogurt', '1 tbsp organic honey', '20g raw almonds', 'Handful of fresh blueberries'],
      calories: 310,
      protein_g: 24,
      carbs_g: 26,
      fat_g: 11,
      recipe_tip: 'High-casein protein snack ideal for sustained amino acid delivery.'
    },
    dinner: {
      name: 'Pan-Seared Wild Salmon with Roasted Sweet Potato',
      items: ['170g wild salmon fillet', '200g baked sweet potato wedges', 'Grilled asparagus with lemon zest', '1 tsp sesame seeds'],
      calories: 610,
      protein_g: 44,
      carbs_g: 52,
      fat_g: 24,
      recipe_tip: 'Rich in anti-inflammatory Omega-3 fatty acids for muscle recovery.'
    }
  };

  db.prepare(`
    INSERT INTO nutrition_plans (user_id, plan_name, bmi, bmi_category, daily_calories, water_intake_liters, meal_data, tips)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    userId,
    'Hypertrophy Fuel & Clean Recovery Plan',
    24.1,
    'Normal weight',
    2550,
    2.7,
    JSON.stringify(sampleMeals),
    JSON.stringify([
      'Consume 25-35g protein per meal for optimal muscle protein synthesis.',
      'Drink 500ml of water upon waking and 500ml 30 minutes before training.',
      'Prioritize complex carbohydrates around workout windows to replenish glycogen stores.'
    ])
  );

  // Seed sample progress logs
  const progressEntries = [
    { weight: 78.2, activity: 'Initial assessment', duration: 45, date: '2026-10-05', notes: 'Starting the program feeling motivated.' },
    { weight: 77.8, activity: 'Upper body & cardio', duration: 50, date: '2026-10-12', notes: 'Better energy, cleaned up snacking.' },
    { weight: 77.3, activity: 'Legs & HIIT session', duration: 45, date: '2026-10-19', notes: 'Sore quads, great sleep quality.' },
    { weight: 76.9, activity: 'Full body strength', duration: 45, date: '2026-10-26', notes: 'Increased dumbbell press by 2kg.' },
    { weight: 76.5, activity: 'Upper hypertrophy', duration: 45, date: '2026-10-31', notes: 'Visible shoulder definition and feeling strong!' },
  ];

  for (const entry of progressEntries) {
    db.prepare(`
      INSERT INTO progress_logs (user_id, weight, activity, workout_duration, notes, recorded_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(userId, entry.weight, entry.activity, entry.duration, entry.notes, entry.date);
  }

  // Seed initial workout logs
  const workoutLogs = [
    { name: 'Dumbbell Bench Press', sets: 4, reps: '10', duration: 15, status: 'completed', date: '2026-10-30', notes: '22kg dumbbells' },
    { name: 'Goblet Squats', sets: 4, reps: '12', duration: 18, status: 'completed', date: '2026-10-31', notes: '24kg dumbbell, excellent depth' },
    { name: 'Plank Hold', sets: 3, reps: '45s', duration: 10, status: 'completed', date: '2026-10-31', notes: 'Strong core engagement' }
  ];

  for (const log of workoutLogs) {
    db.prepare(`
      INSERT INTO workout_logs (user_id, workout_plan_id, exercise_name, sets, repetitions, duration, completion_status, workout_date, notes)
      VALUES (?, 1, ?, ?, ?, ?, ?, ?, ?)
    `).run(userId, log.name, log.sets, log.reps, log.duration, log.status, log.date, log.notes);
  }

  // Seed sample welcome chat message
  db.prepare(`
    INSERT INTO chat_messages (user_id, conversation_id, role, message)
    VALUES (?, 'conv_default', 'assistant', ?)
  `).run(
    userId,
    "Hello Alex! I am your AI Personal Fitness Coach. I see your current goal is Muscle Gain with 4 workout sessions per week using Dumbbells. How are your muscles feeling today, or what would you like guidance on?"
  );
}
