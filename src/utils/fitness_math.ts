/**
 * Pure calculation utilities for Fitness Metrics, BMI, TDEE, and ML Encoding.
 */

export function calculateBMI(weightKg: number, heightCm: number): number {
  if (weightKg <= 0 || heightCm <= 0) return 0;
  const heightM = heightCm / 100;
  const bmi = weightKg / (heightM * heightM);
  return Math.round(bmi * 10) / 10;
}

export function getBMICategory(bmi: number): string {
  if (bmi <= 0) return 'Unknown';
  if (bmi < 18.5) return 'Underweight';
  if (bmi < 25) return 'Normal weight';
  if (bmi < 30) return 'Overweight';
  return 'Obese';
}

/**
 * Mifflin-St Jeor Equation for Basal Metabolic Rate (BMR)
 */
export function calculateBMR(
  weightKg: number,
  heightCm: number,
  age: number,
  gender: 'Male' | 'Female' | 'Other'
): number {
  if (weightKg <= 0 || heightCm <= 0 || age <= 0) return 1800;
  
  // 10 * weight (kg) + 6.25 * height (cm) - 5 * age (y) + s
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  if (gender === 'Male') {
    return Math.round(base + 5);
  } else if (gender === 'Female') {
    return Math.round(base - 161);
  }
  // 'Other' / average
  return Math.round(base - 78);
}

/**
 * Total Daily Energy Expenditure (TDEE) based on workout frequency
 */
export function calculateTDEE(bmr: number, workoutFrequencyDays: number): number {
  let multiplier = 1.2; // Sedentary
  if (workoutFrequencyDays <= 2) multiplier = 1.375; // Light activity
  else if (workoutFrequencyDays <= 4) multiplier = 1.55; // Moderate activity
  else if (workoutFrequencyDays <= 5) multiplier = 1.725; // Very active
  else multiplier = 1.9; // Extra active

  return Math.round(bmr * multiplier);
}

export function calculateTargetCalories(tdee: number, goal: string): number {
  switch (goal) {
    case 'Weight Loss':
    case 'Fat Loss':
      return Math.max(1200, Math.round(tdee - 500));
    case 'Muscle Gain':
      return Math.round(tdee + 350);
    case 'Strength':
      return Math.round(tdee + 200);
    case 'Endurance':
      return Math.round(tdee + 150);
    case 'General Fitness':
    default:
      return tdee;
  }
}

export function calculateMacroSplit(targetCalories: number, goal: string) {
  let proteinPct = 0.3;
  let carbsPct = 0.45;
  let fatPct = 0.25;

  if (goal === 'Muscle Gain' || goal === 'Strength') {
    proteinPct = 0.35;
    carbsPct = 0.45;
    fatPct = 0.2;
  } else if (goal === 'Weight Loss' || goal === 'Fat Loss') {
    proteinPct = 0.35;
    carbsPct = 0.35;
    fatPct = 0.3;
  } else if (goal === 'Endurance') {
    proteinPct = 0.25;
    carbsPct = 0.55;
    fatPct = 0.2;
  }

  // 1g protein = 4 kcal, 1g carb = 4 kcal, 1g fat = 9 kcal
  const protein_g = Math.round((targetCalories * proteinPct) / 4);
  const carbs_g = Math.round((targetCalories * carbsPct) / 4);
  const fat_g = Math.round((targetCalories * fatPct) / 9);

  return { protein_g, carbs_g, fat_g };
}

export function calculateIdealHydration(weightKg: number): number {
  if (weightKg <= 0) return 2.5;
  // Rule of thumb: ~35ml per kg body weight
  const liters = (weightKg * 35) / 1000;
  return Math.round(liters * 10) / 10;
}

/**
 * Feature encoder for the ML recommendation model
 */
export function encodeUserFeatures(profile: {
  age: number;
  weight: number;
  height: number;
  fitness_level: string;
  fitness_goal: string;
  equipment: string;
  workout_duration: string;
}) {
  const bmi = calculateBMI(profile.weight, profile.height);
  
  const levelMap: Record<string, number> = {
    Beginner: 0,
    Intermediate: 1,
    Advanced: 2,
  };

  const goalMap: Record<string, number> = {
    'Weight Loss': 0,
    'Fat Loss': 1,
    'General Fitness': 2,
    Endurance: 3,
    'Muscle Gain': 4,
    Strength: 5,
  };

  const equipMap: Record<string, number> = {
    'No equipment': 0,
    'Resistance bands': 1,
    Dumbbells: 2,
    'Gym equipment': 3,
    'Full gym access': 4,
  };

  const durationMinutes = profile.workout_duration.includes('30')
    ? 30
    : profile.workout_duration.includes('60')
    ? 60
    : 45;

  return {
    age_norm: Math.min(Math.max((profile.age - 16) / 60, 0), 1),
    bmi_norm: Math.min(Math.max((bmi - 15) / 25, 0), 1),
    level: levelMap[profile.fitness_level] ?? 1,
    goal: goalMap[profile.fitness_goal] ?? 2,
    equipment: equipMap[profile.equipment] ?? 0,
    duration: durationMinutes,
  };
}
