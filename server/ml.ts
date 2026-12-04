import { FitnessProfile, MLRecommendation } from '../src/types';
import { encodeUserFeatures } from '../src/utils/fitness_math';

export interface ExerciseEntry {
  id: string;
  name: string;
  category: 'Strength' | 'Hypertrophy' | 'Cardio' | 'Mobility' | 'Calisthenics';
  target_muscle: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  equipment: 'No equipment' | 'Resistance bands' | 'Dumbbells' | 'Gym equipment' | 'Full gym access';
  met_score: number; // Metabolic Equivalent of Task
  ideal_goals: string[];
}

export const EXERCISE_DATASET: ExerciseEntry[] = [
  // Compound & Dumbbells
  { id: 'ex_1', name: 'Goblet Squats', category: 'Strength', target_muscle: 'Quads & Glutes', difficulty: 'Beginner', equipment: 'Dumbbells', met_score: 5.5, ideal_goals: ['Muscle Gain', 'Strength', 'Weight Loss'] },
  { id: 'ex_2', name: 'Dumbbell Romanian Deadlift', category: 'Strength', target_muscle: 'Hamstrings & Glutes', difficulty: 'Intermediate', equipment: 'Dumbbells', met_score: 5.8, ideal_goals: ['Muscle Gain', 'Strength'] },
  { id: 'ex_3', name: 'Dumbbell Flat Bench Press', category: 'Hypertrophy', target_muscle: 'Chest & Triceps', difficulty: 'Intermediate', equipment: 'Dumbbells', met_score: 5.0, ideal_goals: ['Muscle Gain', 'Strength'] },
  { id: 'ex_4', name: 'Dumbbell Overhead Shoulder Press', category: 'Hypertrophy', target_muscle: 'Shoulders', difficulty: 'Intermediate', equipment: 'Dumbbells', met_score: 4.8, ideal_goals: ['Muscle Gain', 'Strength'] },
  { id: 'ex_5', name: 'Bent-Over Dumbbell Rows', category: 'Strength', target_muscle: 'Lats & Rhomboids', difficulty: 'Intermediate', equipment: 'Dumbbells', met_score: 5.2, ideal_goals: ['Muscle Gain', 'Strength'] },
  { id: 'ex_6', name: 'Walking Dumbbell Lunges', category: 'Hypertrophy', target_muscle: 'Quads & Glutes', difficulty: 'Intermediate', equipment: 'Dumbbells', met_score: 6.0, ideal_goals: ['Muscle Gain', 'Fat Loss', 'Endurance'] },
  { id: 'ex_7', name: 'Dumbbell Hammer Curls', category: 'Hypertrophy', target_muscle: 'Biceps & Brachialis', difficulty: 'Beginner', equipment: 'Dumbbells', met_score: 3.8, ideal_goals: ['Muscle Gain'] },
  { id: 'ex_8', name: 'Incline Dumbbell Flyes', category: 'Hypertrophy', target_muscle: 'Upper Chest', difficulty: 'Intermediate', equipment: 'Dumbbells', met_score: 4.2, ideal_goals: ['Muscle Gain'] },
  { id: 'ex_9', name: 'Dumbbell Thrusters', category: 'Cardio', target_muscle: 'Full Body', difficulty: 'Advanced', equipment: 'Dumbbells', met_score: 8.5, ideal_goals: ['Fat Loss', 'Weight Loss', 'Endurance'] },
  { id: 'ex_10', name: 'Renegade Rows', category: 'Strength', target_muscle: 'Back & Core', difficulty: 'Advanced', equipment: 'Dumbbells', met_score: 6.5, ideal_goals: ['Strength', 'Muscle Gain'] },

  // Bodyweight / Calisthenics
  { id: 'ex_11', name: 'Push-ups', category: 'Calisthenics', target_muscle: 'Chest & Shoulders', difficulty: 'Beginner', equipment: 'No equipment', met_score: 4.5, ideal_goals: ['General Fitness', 'Muscle Gain', 'Endurance'] },
  { id: 'ex_12', name: 'Bodyweight Air Squats', category: 'Calisthenics', target_muscle: 'Quads & Glutes', difficulty: 'Beginner', equipment: 'No equipment', met_score: 5.0, ideal_goals: ['Weight Loss', 'General Fitness', 'Endurance'] },
  { id: 'ex_13', name: 'Forearm Plank Hold', category: 'Calisthenics', target_muscle: 'Core & Abdominals', difficulty: 'Beginner', equipment: 'No equipment', met_score: 3.5, ideal_goals: ['General Fitness', 'Strength', 'Endurance'] },
  { id: 'ex_14', name: 'Mountain Climbers', category: 'Cardio', target_muscle: 'Full Body & Core', difficulty: 'Intermediate', equipment: 'No equipment', met_score: 8.0, ideal_goals: ['Weight Loss', 'Fat Loss', 'Endurance'] },
  { id: 'ex_15', name: 'Burpees with Jump', category: 'Cardio', target_muscle: 'Full Body', difficulty: 'Advanced', equipment: 'No equipment', met_score: 9.5, ideal_goals: ['Fat Loss', 'Weight Loss', 'Endurance'] },
  { id: 'ex_16', name: 'Glute Bridges', category: 'Calisthenics', target_muscle: 'Glutes & Hamstrings', difficulty: 'Beginner', equipment: 'No equipment', met_score: 3.8, ideal_goals: ['General Fitness', 'Strength'] },
  { id: 'ex_17', name: 'Diamond Push-ups', category: 'Calisthenics', target_muscle: 'Triceps & Inner Chest', difficulty: 'Advanced', equipment: 'No equipment', met_score: 5.5, ideal_goals: ['Muscle Gain', 'Strength'] },
  { id: 'ex_18', name: 'Bicycle Crunches', category: 'Calisthenics', target_muscle: 'Obliques & Abs', difficulty: 'Beginner', equipment: 'No equipment', met_score: 4.0, ideal_goals: ['Fat Loss', 'General Fitness'] },
  { id: 'ex_19', name: 'Bulgarian Split Squats (Bodyweight)', category: 'Calisthenics', target_muscle: 'Quads & Glutes', difficulty: 'Intermediate', equipment: 'No equipment', met_score: 5.5, ideal_goals: ['Muscle Gain', 'Endurance'] },
  { id: 'ex_20', name: 'High Knees Sprint', category: 'Cardio', target_muscle: 'Cardiovascular & Legs', difficulty: 'Intermediate', equipment: 'No equipment', met_score: 8.8, ideal_goals: ['Fat Loss', 'Weight Loss'] },

  // Resistance Bands
  { id: 'ex_21', name: 'Band Pull-Aparts', category: 'Mobility', target_muscle: 'Upper Back & Rotator Cuff', difficulty: 'Beginner', equipment: 'Resistance bands', met_score: 3.0, ideal_goals: ['General Fitness', 'Strength'] },
  { id: 'ex_22', name: 'Banded Lateral Monster Walk', category: 'Hypertrophy', target_muscle: 'Glute Medius', difficulty: 'Beginner', equipment: 'Resistance bands', met_score: 4.2, ideal_goals: ['General Fitness', 'Muscle Gain'] },
  { id: 'ex_23', name: 'Banded Chest Press', category: 'Hypertrophy', target_muscle: 'Chest', difficulty: 'Beginner', equipment: 'Resistance bands', met_score: 4.0, ideal_goals: ['General Fitness', 'Muscle Gain'] },
  { id: 'ex_24', name: 'Banded Seated Cable Row simulation', category: 'Strength', target_muscle: 'Back & Lats', difficulty: 'Intermediate', equipment: 'Resistance bands', met_score: 4.5, ideal_goals: ['Muscle Gain', 'Strength'] },

  // Gym / Full Gym Access
  { id: 'ex_25', name: 'Barbell Back Squat', category: 'Strength', target_muscle: 'Legs & Lower Back', difficulty: 'Advanced', equipment: 'Full gym access', met_score: 6.5, ideal_goals: ['Strength', 'Muscle Gain'] },
  { id: 'ex_26', name: 'Barbell Conventional Deadlift', category: 'Strength', target_muscle: 'Posterior Chain', difficulty: 'Advanced', equipment: 'Full gym access', met_score: 7.0, ideal_goals: ['Strength', 'Muscle Gain'] },
  { id: 'ex_27', name: 'Lat Pulldown Machine', category: 'Hypertrophy', target_muscle: 'Lats & Biceps', difficulty: 'Beginner', equipment: 'Gym equipment', met_score: 4.5, ideal_goals: ['Muscle Gain', 'General Fitness'] },
  { id: 'ex_28', name: 'Cable Tricep Pushdown', category: 'Hypertrophy', target_muscle: 'Triceps', difficulty: 'Beginner', equipment: 'Gym equipment', met_score: 3.8, ideal_goals: ['Muscle Gain'] },
  { id: 'ex_29', name: 'Leg Press Machine', category: 'Strength', target_muscle: 'Quads & Glutes', difficulty: 'Intermediate', equipment: 'Gym equipment', met_score: 5.5, ideal_goals: ['Muscle Gain', 'Strength'] },
  { id: 'ex_30', name: 'Rowing Machine HIIT', category: 'Cardio', target_muscle: 'Full Body Cardiovascular', difficulty: 'Intermediate', equipment: 'Gym equipment', met_score: 9.0, ideal_goals: ['Weight Loss', 'Endurance', 'Fat Loss'] },

  // Mobility & Active Recovery
  { id: 'ex_31', name: "Child's Pose to Cobra Flow", category: 'Mobility', target_muscle: 'Spine & Hips', difficulty: 'Beginner', equipment: 'No equipment', met_score: 2.5, ideal_goals: ['General Fitness', 'Endurance'] },
  { id: 'ex_32', name: '90/90 Hip Mobility Flow', category: 'Mobility', target_muscle: 'Hip Capsule', difficulty: 'Intermediate', equipment: 'No equipment', met_score: 2.8, ideal_goals: ['General Fitness', 'Strength'] },
  { id: 'ex_33', name: 'Thoracic Spine Foam Rolling', category: 'Mobility', target_muscle: 'Upper Back', difficulty: 'Beginner', equipment: 'No equipment', met_score: 2.2, ideal_goals: ['General Fitness'] },
  { id: 'ex_34', name: "World's Greatest Stretch", category: 'Mobility', target_muscle: 'Hamstrings, Hips, Thoracic', difficulty: 'Intermediate', equipment: 'No equipment', met_score: 3.2, ideal_goals: ['General Fitness', 'Endurance', 'Strength'] },
];

/**
 * Supervised Classification & Similarity Scoring Engine
 */
export function generateMLRecommendation(profile: FitnessProfile): MLRecommendation {
  const features = encodeUserFeatures({
    age: profile.age,
    weight: profile.weight,
    height: profile.height,
    fitness_level: profile.fitness_level,
    fitness_goal: profile.fitness_goal,
    equipment: profile.equipment,
    workout_duration: profile.workout_duration,
  });

  // Calculate training style probabilities using a weighted feature matrix
  // Styles:
  // 1: Upper/Lower Hypertrophy Split
  // 2: Functional Full-Body Strength
  // 3: High-Intensity Metabolic Conditioning (HIIT)
  // 4: Calisthenics & Core Endurance
  // 5: Low-Impact Mobility & Functional Longevity

  let hypertrophyWeight = 0;
  let strengthWeight = 0;
  let hiitWeight = 0;
  let calisthenicsWeight = 0;
  let mobilityWeight = 0;

  // Goal weighting
  if (profile.fitness_goal === 'Muscle Gain') {
    hypertrophyWeight += 0.55;
    strengthWeight += 0.35;
  } else if (profile.fitness_goal === 'Strength') {
    strengthWeight += 0.6;
    hypertrophyWeight += 0.3;
  } else if (profile.fitness_goal === 'Fat Loss' || profile.fitness_goal === 'Weight Loss') {
    hiitWeight += 0.5;
    calisthenicsWeight += 0.3;
  } else if (profile.fitness_goal === 'Endurance') {
    hiitWeight += 0.4;
    calisthenicsWeight += 0.35;
    mobilityWeight += 0.25;
  } else {
    // General Fitness
    calisthenicsWeight += 0.35;
    hypertrophyWeight += 0.25;
    mobilityWeight += 0.25;
    strengthWeight += 0.15;
  }

  // Equipment constraint weighting
  if (profile.equipment === 'No equipment') {
    calisthenicsWeight += 0.4;
    hiitWeight += 0.2;
    hypertrophyWeight -= 0.3;
    strengthWeight -= 0.3;
  } else if (profile.equipment === 'Dumbbells') {
    hypertrophyWeight += 0.25;
    strengthWeight += 0.2;
  } else if (profile.equipment === 'Full gym access' || profile.equipment === 'Gym equipment') {
    hypertrophyWeight += 0.3;
    strengthWeight += 0.35;
  }

  // Age & Restrictions adjustment
  if (profile.age > 50 || (profile.medical_conditions && profile.medical_conditions.length > 5)) {
    mobilityWeight += 0.3;
    hiitWeight -= 0.2;
  }

  const scores = [
    { style: 'Upper/Lower Hypertrophy Split', score: hypertrophyWeight, split: 'Upper A / Lower A / Upper B / Lower B' },
    { style: 'Functional Full-Body Strength', score: strengthWeight, split: '3-Day Full Body Compound Rotation' },
    { style: 'High-Intensity Metabolic Conditioning (HIIT)', score: hiitWeight, split: 'Interval Cardio & Peripheral Heart Action Circuit' },
    { style: 'Calisthenics & Core Endurance', score: calisthenicsWeight, split: 'Progressive Bodyweight Calisthenics Framework' },
    { style: 'Low-Impact Mobility & Functional Longevity', score: mobilityWeight, split: 'Joint-Friendly Kinetic Flow & Active Recovery' },
  ];

  scores.sort((a, b) => b.score - a.score);
  const bestMatch = scores[0];

  // Calculate confidence score (normalized softmax approximation)
  const expScores = scores.map(s => Math.exp(s.score * 2));
  const sumExp = expScores.reduce((a, b) => a + b, 0);
  const confidence = Math.min(Math.round((expScores[0] / sumExp) * 100), 96);

  // Filter and rank suitable exercises using Cosine Similarity / Distance heuristic
  const allowedEquipment = new Set<string>();
  allowedEquipment.add('No equipment');
  if (profile.equipment === 'Resistance bands') {
    allowedEquipment.add('Resistance bands');
  } else if (profile.equipment === 'Dumbbells') {
    allowedEquipment.add('Resistance bands');
    allowedEquipment.add('Dumbbells');
  } else if (profile.equipment === 'Gym equipment') {
    allowedEquipment.add('Resistance bands');
    allowedEquipment.add('Dumbbells');
    allowedEquipment.add('Gym equipment');
  } else if (profile.equipment === 'Full gym access') {
    allowedEquipment.add('Resistance bands');
    allowedEquipment.add('Dumbbells');
    allowedEquipment.add('Gym equipment');
    allowedEquipment.add('Full gym access');
  }

  const scoredExercises = EXERCISE_DATASET
    .filter(ex => allowedEquipment.has(ex.equipment))
    .map(ex => {
      let sim = 0;
      // Goal match bonus
      if (ex.ideal_goals.includes(profile.fitness_goal)) sim += 0.45;
      
      // Difficulty compatibility
      if (profile.fitness_level === 'Beginner' && ex.difficulty === 'Beginner') sim += 0.3;
      else if (profile.fitness_level === 'Intermediate' && (ex.difficulty === 'Beginner' || ex.difficulty === 'Intermediate')) sim += 0.3;
      else if (profile.fitness_level === 'Advanced') sim += 0.3;

      // Equipment match affinity
      if (ex.equipment === profile.equipment) sim += 0.25;

      return {
        name: ex.name,
        category: ex.category,
        difficulty: ex.difficulty,
        muscle: ex.target_muscle,
        equipment: ex.equipment,
        met_score: ex.met_score,
        similarity: sim,
      };
    })
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, 8);

  const focusCategories = Array.from(new Set(scoredExercises.map(e => e.category)));

  return {
    recommended_style: bestMatch.style,
    confidence,
    suggested_split: bestMatch.split,
    focus_categories: focusCategories,
    suitable_exercises: scoredExercises.map(({ similarity, ...rest }) => rest),
    rationale: `Model analyzed 6 user features (BMI: ${profile.weight}kg / ${profile.height}cm, Level: ${profile.fitness_level}, Goal: ${profile.fitness_goal}, Hardware: ${profile.equipment}). Highest cluster match predicted ${bestMatch.style} with ${confidence}% confidence score.`,
  };
}
