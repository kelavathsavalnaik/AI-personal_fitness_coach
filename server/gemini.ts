import { GoogleGenAI } from '@google/genai';
import { FitnessProfile, DayWorkout, MealItem } from '../src/types';
import { calculateBMI, getBMICategory, calculateBMR, calculateTDEE, calculateTargetCalories, calculateMacroSplit, calculateIdealHydration } from '../src/utils/fitness_math';

const apiKey = process.env.GEMINI_API_KEY || '';

let ai: GoogleGenAI | null = null;
if (apiKey) {
  ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

/**
 * Generate a personalized weekly workout plan using the AI engine
 */
export async function generateAIWorkoutPlan(profile: FitnessProfile, customNotes?: string): Promise<{
  plan_name: string;
  schedule: DayWorkout[];
  status_info: string;
}> {
  const planPrompt = `
You are a master sports scientist and certified strength and conditioning coach (CSCS).
Create an elite, science-backed, personalized weekly workout plan for this client:

CLIENT PROFILE:
- Full Name: ${profile.full_name}
- Age: ${profile.age} | Gender: ${profile.gender}
- Height: ${profile.height} cm | Weight: ${profile.weight} kg
- Fitness Level: ${profile.fitness_level}
- Primary Goal: ${profile.fitness_goal}
- Available Equipment: ${profile.equipment}
- Target Workout Duration: ${profile.workout_duration}
- Workout Frequency: ${profile.workout_frequency}
- Medical Conditions / Injuries: ${profile.medical_conditions || 'None reported'}
- Exercise Restrictions: ${profile.exercise_restrictions || 'None reported'}
${customNotes ? `- Additional Client Notes: ${customNotes}` : ''}

SAFETY AND PERSONALIZATION RULES:
1. Never prescribe exercises that violate the client's reported medical conditions or restrictions.
2. If equipment is "No equipment", prescribe purely bodyweight calisthenics. If "Dumbbells", optimize dumbbell work.
3. Keep daily routines within the requested duration (${profile.workout_duration}).
4. Include explicit warm-ups, cool-downs, sets, reps, and rest intervals.
5. Provide a full 7-day schedule (e.g. Monday through Sunday), matching the frequency (${profile.workout_frequency}) with appropriate rest or active recovery days.

Respond ONLY with valid JSON conforming to this structure:
{
  "plan_name": "string (e.g., '4-Week Hypertrophy & Core Protocol')",
  "schedule": [
    {
      "day": "Monday",
      "title": "string (e.g. Upper Body Strength)",
      "focus": "string (e.g. Chest & Back)",
      "is_rest": false,
      "warmup": ["string", "string"],
      "exercises": [
        {
          "name": "string",
          "sets": 3,
          "reps": "8-10",
          "rest": "60-90s",
          "target_muscle": "string",
          "equipment": "string"
        }
      ],
      "cooldown": ["string", "string"],
      "estimated_minutes": 45
    }
  ]
}
`;

  if (ai) {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: planPrompt,
        config: {
          systemInstruction: 'You are an elite AI personal trainer. Output ONLY structured, valid JSON without markdown fences.',
          responseMimeType: 'application/json',
        },
      });

      const text = response.text?.trim() || '';
      const cleanJson = text.replace(/^```json\s*/, '').replace(/\s*```$/, '');
      const parsed = JSON.parse(cleanJson);

      if (parsed.schedule && Array.isArray(parsed.schedule)) {
        return {
          plan_name: parsed.plan_name || `${profile.fitness_goal} Custom Protocol`,
          schedule: parsed.schedule,
          status_info: 'Generated with AI Sports Intelligence Engine',
        };
      }
    } catch (err) {
      console.warn('Gemini workout generation error, using fallback:', err);
    }
  }

  // Deterministic high-quality algorithmic fallback
  return getAlgorithmicWorkoutPlan(profile, customNotes);
}

/**
 * Generate personalized nutrition recommendations using the AI engine
 */
export async function generateAINutritionPlan(profile: FitnessProfile): Promise<{
  plan_name: string;
  bmi: number;
  bmi_category: string;
  daily_calories: number;
  water_intake_liters: number;
  macronutrients: { protein_g: number; carbs_g: number; fat_g: number };
  meals: {
    breakfast: MealItem;
    lunch: MealItem;
    dinner: MealItem;
    snack: MealItem;
  };
  tips: string[];
  status_info: string;
}> {
  const bmi = calculateBMI(profile.weight, profile.height);
  const bmiCat = getBMICategory(bmi);
  const bmr = calculateBMR(profile.weight, profile.height, profile.age, profile.gender);
  const freqDays = parseInt(profile.workout_frequency.charAt(0)) || 3;
  const tdee = calculateTDEE(bmr, freqDays);
  const targetCalories = calculateTargetCalories(tdee, profile.fitness_goal);
  const macros = calculateMacroSplit(targetCalories, profile.fitness_goal);
  const water = calculateIdealHydration(profile.weight);

  const nutritionPrompt = `
You are a registered sports dietitian and nutritionist.
Design a personalized daily nutrition plan for this client:

CLIENT INFO:
- Age: ${profile.age} | Gender: ${profile.gender}
- Height: ${profile.height} cm | Weight: ${profile.weight} kg
- BMI: ${bmi} (${bmiCat})
- Target Calories: ${targetCalories} kcal
- Target Macros: Protein ${macros.protein_g}g, Carbs ${macros.carbs_g}g, Fat ${macros.fat_g}g
- Goal: ${profile.fitness_goal}
- Dietary Preferences: ${profile.dietary_preferences || 'Standard Balanced'}
- Food Allergies / Intolerances: ${profile.food_allergies || 'None'}

RULES:
1. STRICTLY EXCLUDE any allergens (${profile.food_allergies || 'None'}).
2. Ensure meals meet the target totals (~${targetCalories} kcal).
3. Provide breakfast, lunch, dinner, and an energizing snack.
4. Include meal names, ingredient portions, calories, and exact macro breakdown for each meal.
5. Provide 3 evidence-based nutritional tips.

Respond ONLY with valid JSON conforming to this structure:
{
  "plan_name": "string (e.g. 'Targeted Lean Mass & Metabolic Fuel Plan')",
  "meals": {
    "breakfast": {
      "name": "string",
      "items": ["string", "string"],
      "calories": 550,
      "protein_g": 35,
      "carbs_g": 60,
      "fat_g": 18,
      "recipe_tip": "string"
    },
    "lunch": {
      "name": "string",
      "items": ["string"],
      "calories": 650,
      "protein_g": 48,
      "carbs_g": 65,
      "fat_g": 20,
      "recipe_tip": "string"
    },
    "dinner": {
      "name": "string",
      "items": ["string"],
      "calories": 600,
      "protein_g": 42,
      "carbs_g": 50,
      "fat_g": 22,
      "recipe_tip": "string"
    },
    "snack": {
      "name": "string",
      "items": ["string"],
      "calories": 300,
      "protein_g": 20,
      "carbs_g": 30,
      "fat_g": 10,
      "recipe_tip": "string"
    }
  },
  "tips": ["string", "string", "string"]
}
`;

  if (ai) {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: nutritionPrompt,
        config: {
          systemInstruction: 'You are an expert sports nutritionist. Return ONLY valid JSON.',
          responseMimeType: 'application/json',
        },
      });

      const text = response.text?.trim() || '';
      const cleanJson = text.replace(/^```json\s*/, '').replace(/\s*```$/, '');
      const parsed = JSON.parse(cleanJson);

      if (parsed.meals && parsed.meals.breakfast) {
        return {
          plan_name: parsed.plan_name || `${profile.fitness_goal} Nutrition Plan`,
          bmi,
          bmi_category: bmiCat,
          daily_calories: targetCalories,
          water_intake_liters: water,
          macronutrients: macros,
          meals: parsed.meals,
          tips: parsed.tips || [
            'Drink water before meals to optimize digestion and hydration.',
            'Aim for 25-35g protein per feeding window.',
            'Keep added sugars under 10% of total daily energy.',
          ],
          status_info: 'Generated with AI Nutritional Intelligence Engine',
        };
      }
    } catch (err) {
      console.warn('Gemini nutrition generation error, using fallback:', err);
    }
  }

  return getAlgorithmicNutritionPlan(profile, bmi, bmiCat, targetCalories, water, macros);
}

/**
 * Chat with AI Personal Fitness Coach with user fitness profile context
 */
export async function chatWithFitnessCoach(
  userMessage: string,
  profile: FitnessProfile | null,
  history: Array<{ role: 'user' | 'assistant'; message: string }>
): Promise<string> {
  const profileContext = profile
    ? `User Profile:
- Name: ${profile.full_name}
- Age: ${profile.age}, Gender: ${profile.gender}
- Height: ${profile.height} cm, Weight: ${profile.weight} kg
- Fitness Level: ${profile.fitness_level}
- Fitness Goal: ${profile.fitness_goal}
- Available Equipment: ${profile.equipment}
- Preferred Duration: ${profile.workout_duration}
- Workout Frequency: ${profile.workout_frequency}
- Medical/Injuries: ${profile.medical_conditions || 'None reported'}
- Restrictions: ${profile.exercise_restrictions || 'None reported'}`
    : 'No fitness profile has been completed yet.';

  const systemInstruction = `
You are the AI Personal Fitness Coach, a world-class virtual trainer, strength coach, and sports nutritionist.
Your mission is to provide empathetic, evidence-based, highly practical advice tailored to the user's specific fitness profile.

${profileContext}

SAFETY & ETHICAL GUIDELINES:
- You must NOT diagnose medical conditions or prescribe treatments or medications.
- If the user mentions sharp pain, acute injuries, or medical symptoms, instruct them to seek medical clearance from a qualified healthcare professional.
- Do not make false promises or claim results are 100% guaranteed.
- Keep answers motivating, structured, and easy to read with bullet points when explaining exercises or meal suggestions.
- Keep responses concise (around 150-250 words) unless in-depth steps are specifically requested.
`;

  if (ai) {
    try {
      // Build conversation contents
      const contents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];

      // Add recent history (up to last 6 messages)
      const recentHistory = history.slice(-6);
      for (const item of recentHistory) {
        contents.push({
          role: item.role === 'user' ? 'user' : 'model',
          parts: [{ text: item.message }],
        });
      }

      // Add the latest user message
      contents.push({
        role: 'user',
        parts: [{ text: userMessage }],
      });

      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents,
        config: {
          systemInstruction,
        },
      });

      if (response.text) {
        return response.text;
      }
    } catch (err) {
      console.warn('Gemini chat error, using expert rule-based engine:', err);
    }
  }

  // Graceful rule-based AI fitness coaching fallback
  return getFallbackChatResponse(userMessage, profile);
}

// ==================== DETERMINISTIC FALLBACK ENGINES ====================

function getAlgorithmicWorkoutPlan(profile: FitnessProfile, customNotes?: string) {
  const isBeginner = profile.fitness_level === 'Beginner';
  const hasDumbbells = profile.equipment === 'Dumbbells' || profile.equipment.includes('gym');
  const duration = profile.workout_duration.includes('30') ? 30 : profile.workout_duration.includes('60') ? 60 : 45;

  const schedule: DayWorkout[] = [
    {
      day: 'Monday',
      title: hasDumbbells ? 'Upper Body Push & Pull' : 'Upper Body Calisthenics Power',
      focus: 'Chest, Shoulders & Back',
      is_rest: false,
      warmup: ['Arm Circles (2 mins)', 'Band or Doorway Chest Stretch (2 mins)', 'Scapular Shrugs (15 reps)'],
      exercises: hasDumbbells
        ? [
            { name: 'Dumbbell Floor or Bench Press', sets: isBeginner ? 3 : 4, reps: '8-10', rest: '90s', target_muscle: 'Chest', equipment: 'Dumbbells' },
            { name: 'Dumbbell Bent-Over Rows', sets: 3, reps: '10-12', rest: '75s', target_muscle: 'Upper Back', equipment: 'Dumbbells' },
            { name: 'Dumbbell Standing Overhead Press', sets: 3, reps: '10', rest: '75s', target_muscle: 'Deltoids', equipment: 'Dumbbells' },
            { name: 'Dumbbell Hammer Curls', sets: 3, reps: '12', rest: '60s', target_muscle: 'Biceps', equipment: 'Dumbbells' },
          ]
        : [
            { name: 'Standard Push-ups (or Incline Push-ups)', sets: isBeginner ? 3 : 4, reps: isBeginner ? '8-10' : '12-15', rest: '60s', target_muscle: 'Chest & Triceps', equipment: 'No equipment' },
            { name: 'Prone Cobra Hold (Back extension)', sets: 3, reps: '30 seconds', rest: '45s', target_muscle: 'Upper Back & Spine', equipment: 'No equipment' },
            { name: 'Pike Push-ups', sets: 3, reps: '8-10', rest: '60s', target_muscle: 'Shoulders', equipment: 'No equipment' },
            { name: 'Doorframe Towel Rows', sets: 3, reps: '12-15', rest: '60s', target_muscle: 'Lats & Rhomboids', equipment: 'No equipment' },
          ],
      cooldown: ['Cross-Arm Shoulder Stretch (2 mins)', 'Overhead Triceps Stretch (2 mins)'],
      estimated_minutes: duration,
    },
    {
      day: 'Tuesday',
      title: 'Lower Body & Core Foundation',
      focus: 'Quads, Hamstrings & Glutes',
      is_rest: false,
      warmup: ['Leg Swings (2 mins)', 'Bodyweight Air Squats (15 reps)', 'Glute Bridges (15 reps)'],
      exercises: hasDumbbells
        ? [
            { name: 'Goblet Squats', sets: 4, reps: '10-12', rest: '90s', target_muscle: 'Quads & Glutes', equipment: 'Dumbbells' },
            { name: 'Dumbbell Romanian Deadlifts', sets: 3, reps: '10', rest: '90s', target_muscle: 'Hamstrings', equipment: 'Dumbbells' },
            { name: 'Walking Dumbbell Lunges', sets: 3, reps: '10 each leg', rest: '60s', target_muscle: 'Legs & Core', equipment: 'Dumbbells' },
            { name: 'Forearm Plank Hold', sets: 3, reps: '45 seconds', rest: '45s', target_muscle: 'Core', equipment: 'No equipment' },
          ]
        : [
            { name: 'Bodyweight Air Squats', sets: 4, reps: '15-20', rest: '60s', target_muscle: 'Quads', equipment: 'No equipment' },
            { name: 'Single-Leg Glute Bridges', sets: 3, reps: '12 each side', rest: '45s', target_muscle: 'Glutes & Hamstrings', equipment: 'No equipment' },
            { name: 'Reverse Lunges', sets: 3, reps: '12 each side', rest: '60s', target_muscle: 'Quads & Hips', equipment: 'No equipment' },
            { name: 'Bicycle Crunches', sets: 3, reps: '20 total', rest: '45s', target_muscle: 'Abs & Obliques', equipment: 'No equipment' },
          ],
      cooldown: ['Hamstring Stretch (2 mins)', 'Standing Quad Stretch (2 mins)', "Child's Pose (2 mins)"],
      estimated_minutes: duration,
    },
    {
      day: 'Wednesday',
      title: 'Active Mobility & Aerobic Recovery',
      focus: 'Cardiovascular Health & Joint Restoration',
      is_rest: true,
      warmup: ['Cat-Cow Flow (2 mins)', 'Thoracic Twists (2 mins)'],
      exercises: [
        { name: 'Brisk Walk or Light Jogging', sets: 1, reps: '20-25 mins', rest: '0s', target_muscle: 'Cardiovascular', equipment: 'No equipment' },
        { name: '90/90 Hip Mobility & Flow', sets: 2, reps: '10 mins', rest: '0s', target_muscle: 'Hips & Pelvis', equipment: 'No equipment' },
      ],
      cooldown: ['Full Body Foam Rolling / Deep Breathing (5 mins)'],
      estimated_minutes: 35,
    },
    {
      day: 'Thursday',
      title: hasDumbbells ? 'Posterior Chain & Hypertrophy' : 'Full Body Calisthenics Volume',
      focus: 'Back, Biceps & Hamstrings',
      is_rest: false,
      warmup: ['Hip Hinges (15 reps)', 'Arm Sweeps (2 mins)'],
      exercises: hasDumbbells
        ? [
            { name: 'Single-Arm Dumbbell Row', sets: 4, reps: '10 each side', rest: '75s', target_muscle: 'Lats & Rhomboids', equipment: 'Dumbbells' },
            { name: 'Dumbbell Sumo Deadlift', sets: 3, reps: '10', rest: '90s', target_muscle: 'Glutes & Adductors', equipment: 'Dumbbells' },
            { name: 'Incline or Standing Bicep Curls', sets: 3, reps: '12', rest: '60s', target_muscle: 'Biceps', equipment: 'Dumbbells' },
            { name: 'Dumbbell Russian Twists', sets: 3, reps: '16 total', rest: '45s', target_muscle: 'Obliques', equipment: 'Dumbbells' },
          ]
        : [
            { name: 'Bodyweight Bulgarian Split Squats', sets: 3, reps: '10 each leg', rest: '60s', target_muscle: 'Quads & Glutes', equipment: 'No equipment' },
            { name: 'Wide Grip Push-ups', sets: 3, reps: '12', rest: '60s', target_muscle: 'Outer Chest', equipment: 'No equipment' },
            { name: 'Superman Back Extensions', sets: 3, reps: '15 reps', rest: '45s', target_muscle: 'Lower Back & Glutes', equipment: 'No equipment' },
            { name: 'Dead Bug Core Stability', sets: 3, reps: '12 per side', rest: '45s', target_muscle: 'Deep Core', equipment: 'No equipment' },
          ],
      cooldown: ['Pigeon Pose (2 mins each)', 'Doorway Chest Opener (2 mins)'],
      estimated_minutes: duration,
    },
    {
      day: 'Friday',
      title: 'Full Body Functional Conditioning',
      focus: 'Cardio & Strength Synthesis',
      is_rest: false,
      warmup: ['Jumping Jacks (2 mins)', 'Bodyweight Good Mornings (15 reps)'],
      exercises: [
        { name: 'Mountain Climbers', sets: 3, reps: '30 seconds', rest: '45s', target_muscle: 'Core & Cardio', equipment: 'No equipment' },
        { name: hasDumbbells ? 'Dumbbell Thrusters' : 'Jump Squats', sets: 3, reps: '10-12', rest: '75s', target_muscle: 'Full Body', equipment: hasDumbbells ? 'Dumbbells' : 'No equipment' },
        { name: 'High Plank to Downward Dog', sets: 3, reps: '10 transitions', rest: '45s', target_muscle: 'Shoulders & Core', equipment: 'No equipment' },
      ],
      cooldown: ['Cobra to Child Pose Flow (3 mins)', 'Quad Stretch (2 mins)'],
      estimated_minutes: duration,
    },
    {
      day: 'Saturday',
      title: 'Rest & Optional Light Outdoor Activity',
      focus: 'Restoration',
      is_rest: true,
      warmup: [],
      exercises: [],
      cooldown: [],
      estimated_minutes: 0,
    },
    {
      day: 'Sunday',
      title: 'Rest & Weekly Preparation',
      focus: 'Rest & Mental Readiness',
      is_rest: true,
      warmup: [],
      exercises: [],
      cooldown: [],
      estimated_minutes: 0,
    },
  ];

  return {
    plan_name: `${profile.fitness_goal} Systematic Protocol (${profile.equipment})`,
    schedule,
    status_info: 'Generated with Sports Science Rules Engine',
  };
}

function getAlgorithmicNutritionPlan(
  profile: FitnessProfile,
  bmi: number,
  bmiCat: string,
  targetCalories: number,
  water: number,
  macros: { protein_g: number; carbs_g: number; fat_g: number }
) {
  const isWeightLoss = profile.fitness_goal.includes('Loss');
  const isMuscle = profile.fitness_goal === 'Muscle Gain' || profile.fitness_goal === 'Strength';

  const breakfast: MealItem = {
    name: isMuscle ? 'High-Protein Muscle Oats & Chia Bowl' : 'Metabolic Awakening Berry Protein Porridge',
    items: [
      '75g whole rolled oats',
      '1 scoop whey or plant protein powder',
      '200ml unsweetened almond milk',
      '1 medium sliced banana or 1 cup mixed berries',
      '15g crushed walnuts or chia seeds',
    ],
    calories: Math.round(targetCalories * 0.25),
    protein_g: Math.round(macros.protein_g * 0.28),
    carbs_g: Math.round(macros.carbs_g * 0.3),
    fat_g: Math.round(macros.fat_g * 0.22),
    recipe_tip: 'Mix dry oats with hot milk, stir in protein off-heat to avoid clumping, then top with fruit.',
  };

  const lunch: MealItem = {
    name: 'Grilled Herb Chicken & Quinoa Mediterranean Bowl',
    items: [
      '180g marinated chicken breast (or spiced tofu steaks)',
      '1 cup cooked fluffy quinoa or brown rice',
      'Steamed broccoli florets and roasted zucchini',
      '1 tablespoon extra virgin olive oil lemon dressing',
    ],
    calories: Math.round(targetCalories * 0.35),
    protein_g: Math.round(macros.protein_g * 0.35),
    carbs_g: Math.round(macros.carbs_g * 0.35),
    fat_g: Math.round(macros.fat_g * 0.35),
    recipe_tip: 'Prep quinoa in bulk for effortless weekly meal assembly.',
  };

  const dinner: MealItem = {
    name: 'Pan-Roasted Wild Salmon & Roasted Sweet Potato',
    items: [
      '170g wild salmon fillet (or tempeh steak)',
      '200g roasted sweet potato cubes with rosemary',
      'Grilled asparagus spears and cherry tomatoes',
      '1 teaspoon toasted sesame seeds',
    ],
    calories: Math.round(targetCalories * 0.28),
    protein_g: Math.round(macros.protein_g * 0.25),
    carbs_g: Math.round(macros.carbs_g * 0.25),
    fat_g: Math.round(macros.fat_g * 0.3),
    recipe_tip: 'Bake sweet potatoes at 200°C for 25 mins until caramelized.',
  };

  const snack: MealItem = {
    name: 'Greek Yogurt & Honey Berry Parfait',
    items: [
      '180g non-fat Greek yogurt (or coconut skyr)',
      '1 teaspoon pure honey',
      '20g raw almonds',
      'Half cup fresh blueberries',
    ],
    calories: Math.round(targetCalories * 0.12),
    protein_g: Math.round(macros.protein_g * 0.12),
    carbs_g: Math.round(macros.carbs_g * 0.1),
    fat_g: Math.round(macros.fat_g * 0.13),
    recipe_tip: 'High casein protein profile provides prolonged muscle satiety.',
  };

  return {
    plan_name: `${profile.fitness_goal} Precision Nutrition Template`,
    bmi,
    bmi_category: bmiCat,
    daily_calories: targetCalories,
    water_intake_liters: water,
    macronutrients: macros,
    meals: { breakfast, lunch, dinner, snack },
    tips: [
      'Consume 25-35g protein per feeding window to maximize Muscle Protein Synthesis (MPS).',
      `Aim to drink ~${water} Liters of water evenly across the day for optimal metabolic function.`,
      isWeightLoss
        ? 'Fill half of your lunch and dinner plates with fibrous green vegetables to enhance fullness.'
        : 'Time a portion of complex carbs 90 minutes before your workout to fuel training intensity.',
    ],
    status_info: 'Generated with Dietetic Formulas Engine',
  };
}

function getFallbackChatResponse(userMessage: string, profile: FitnessProfile | null): string {
  const lower = userMessage.toLowerCase();
  const userName = profile?.full_name?.split(' ')[0] || 'friend';
  const goal = profile?.fitness_goal || 'General Fitness';

  if (lower.includes('sore') || lower.includes('pain') || lower.includes('hurt')) {
    return `Hello ${userName}. If you are experiencing normal Delayed Onset Muscle Soreness (DOMS), light walking, foam rolling, and adequate hydration (~${profile ? calculateIdealHydration(profile.weight) : '2.5'}L) will promote blood flow and recovery. However, if you feel acute, sharp, or localized joint pain, please stop the movement immediately and consult a physician or physical therapist before continuing.`;
  }

  if (lower.includes('protein') || lower.includes('eat') || lower.includes('diet') || lower.includes('food')) {
    return `For your goal of **${goal}**, nutrition timing and consistency are essential. Aim for approximately 1.6 to 2.2 grams of protein per kilogram of body weight spread across 3-4 meals. Great sources include poultry, wild fish, eggs, tofu, Greek yogurt, and legumes. Make sure to stay hydrated and pair protein with complex carbs before workouts!`;
  }

  if (lower.includes('lose') || lower.includes('fat') || lower.includes('weight')) {
    return `To successfully achieve sustainable fat loss, the foundation is a modest caloric deficit (300-500 calories below maintenance) combined with resistance training. This ensures you lose adipose fat while preserving lean muscle mass. Prioritize high-volume vegetables, lean protein at every meal, and aim for 8,000 to 10,000 steps daily.`;
  }

  if (lower.includes('muscle') || lower.includes('gain') || lower.includes('hypertrophy') || lower.includes('bulk')) {
    return `Building lean muscle requires three pillars: **Progressive Overload** (gradually adding weight or reps over time), a slight caloric surplus (~200-350 kcal above maintenance), and 7-9 hours of quality sleep for hormonal repair. With your ${profile?.equipment || 'current equipment'}, focus on controlled tempo and executing reps with proper form!`;
  }

  return `Great question! Based on your ${goal} target, staying consistent with your scheduled workouts and maintaining steady daily hydration are the highest-leverage habits. Focus on strict exercise form, track your sets in your log, and let me know if you would like to adjust your current routine or review meal ideas!`;
}
