export interface User {
  id: number;
  name: string;
  email: string;
  created_at: string;
}

export type FitnessLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type FitnessGoal =
  | 'Weight Loss'
  | 'Muscle Gain'
  | 'Fat Loss'
  | 'Strength'
  | 'Endurance'
  | 'General Fitness';

export type AvailableEquipment =
  | 'No equipment'
  | 'Dumbbells'
  | 'Resistance bands'
  | 'Gym equipment'
  | 'Full gym access';

export type WorkoutDuration = '30 minutes' | '45 minutes' | '60 minutes';

export type WorkoutFrequency =
  | '2 days per week'
  | '3 days per week'
  | '4 days per week'
  | '5 days per week'
  | '6 days per week';

export interface FitnessProfile {
  id?: number;
  user_id?: number;
  full_name: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  height: number; // in cm
  weight: number; // in kg
  fitness_level: FitnessLevel;
  fitness_goal: FitnessGoal;
  medical_conditions?: string;
  exercise_restrictions?: string;
  equipment: AvailableEquipment;
  workout_duration: WorkoutDuration;
  workout_frequency: WorkoutFrequency;
  dietary_preferences?: string;
  food_allergies?: string;
  created_at?: string;
  updated_at?: string;
}

export interface ExerciseItem {
  id?: string;
  name: string;
  sets: number;
  reps: string;
  rest: string;
  duration?: string;
  target_muscle: string;
  equipment: string;
  completed?: boolean;
  notes?: string;
}

export interface DayWorkout {
  day: string;
  title: string;
  focus: string;
  is_rest: boolean;
  warmup?: string[];
  exercises: ExerciseItem[];
  cooldown?: string[];
  estimated_minutes: number;
  completed?: boolean;
}

export interface WorkoutPlan {
  id: number;
  user_id: number;
  plan_name: string;
  fitness_goal: string;
  fitness_level: string;
  schedule: DayWorkout[];
  created_at: string;
  status: 'active' | 'completed' | 'archived';
}

export interface WorkoutLog {
  id: number;
  user_id: number;
  workout_plan_id?: number;
  exercise_name: string;
  sets: number;
  repetitions: string;
  duration: number; // minutes
  completion_status: 'completed' | 'skipped' | 'partial';
  workout_date: string;
  notes?: string;
}

export interface MealItem {
  name: string;
  items: string[];
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  recipe_tip?: string;
}

export interface NutritionPlan {
  id: number;
  user_id: number;
  plan_name: string;
  bmi: number;
  bmi_category: string;
  daily_calories: number;
  water_intake_liters: number;
  macronutrients: {
    protein_g: number;
    carbs_g: number;
    fat_g: number;
  };
  meals: {
    breakfast: MealItem;
    lunch: MealItem;
    dinner: MealItem;
    snack: MealItem;
  };
  tips: string[];
  created_at: string;
}

export interface ProgressLog {
  id: number;
  user_id: number;
  weight: number;
  activity: string;
  workout_duration: number;
  notes?: string;
  recorded_at: string;
}

export interface ChatMessage {
  id: number;
  user_id: number;
  conversation_id: string;
  role: 'user' | 'assistant' | 'system';
  message: string;
  created_at: string;
}

export interface UserSettings {
  user_id: number;
  theme: 'dark' | 'light';
  email_notifications: boolean;
  workout_reminders: boolean;
  weekly_summary: boolean;
}

export interface DashboardData {
  user: User;
  profile: FitnessProfile | null;
  metrics: {
    current_weight: number;
    target_weight?: number;
    fitness_goal: string;
    fitness_level: string;
    weekly_workout_completion: number;
    total_workouts_completed: number;
    daily_calories_target: number;
    water_target_liters: number;
    bmi: number;
    bmi_category: string;
  };
  weekly_activity: Array<{
    day: string;
    target_minutes: number;
    actual_minutes: number;
    completed: boolean;
  }>;
  weight_progress: Array<{
    date: string;
    weight: number;
  }>;
  recent_logs: WorkoutLog[];
  active_plan: WorkoutPlan | null;
}

export interface MLRecommendation {
  recommended_style: string;
  confidence: number;
  suggested_split: string;
  focus_categories: string[];
  suitable_exercises: Array<{
    name: string;
    category: string;
    difficulty: string;
    muscle: string;
    equipment: string;
    met_score: number;
  }>;
  rationale: string;
}
