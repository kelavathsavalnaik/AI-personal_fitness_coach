import React, { useState, useEffect } from 'react';
import {
  Utensils,
  Sparkles,
  Droplets,
  Flame,
  Scale,
  Plus,
  RefreshCw,
  AlertCircle,
  Apple,
  CheckCircle2,
  PieChart as PieIcon,
  ShieldCheck,
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { NutritionPlan, MealItem } from '../types';
import { calculateBMI, getBMICategory, calculateBMR, calculateTDEE, calculateTargetCalories, calculateMacroSplit, calculateIdealHydration } from '../utils/fitness_math';

export const NutritionPage: React.FC = () => {
  const { profile } = useAuth();
  const [nutrition, setNutrition] = useState<NutritionPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [loggedWaterMl, setLoggedWaterMl] = useState(1500);

  const fetchNutrition = async () => {
    try {
      setLoading(true);
      const res = await api.getNutrition();
      setNutrition(res.plan);
    } catch (err) {
      console.error('Failed to load nutrition:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNutrition();
  }, []);

  const handleGenerate = async () => {
    if (!profile) {
      alert('Please complete your profile first!');
      return;
    }
    setGenerating(true);
    try {
      const res = await api.generateNutrition();
      setNutrition(res.plan);
    } catch (err: any) {
      alert('Failed to generate nutrition plan: ' + err.message);
    } finally {
      setGenerating(false);
    }
  };

  const handleAddWater = (amountMl: number) => {
    setLoggedWaterMl((prev) => Math.min(prev + amountMl, 6000));
  };

  // Calculations for display
  const weight = profile?.weight || 70;
  const height = profile?.height || 175;
  const age = profile?.age || 25;
  const gender = profile?.gender || 'Male';
  const goal = profile?.fitness_goal || 'General Fitness';
  const freqDays = profile ? parseInt(profile.workout_frequency.charAt(0)) || 3 : 3;

  const currentBMI = calculateBMI(weight, height);
  const bmiCategory = getBMICategory(currentBMI);
  const bmr = calculateBMR(weight, height, age, gender);
  const tdee = calculateTDEE(bmr, freqDays);
  const targetCalories = calculateTargetCalories(tdee, goal);
  const targetMacros = calculateMacroSplit(targetCalories, goal);
  const targetWaterL = calculateIdealHydration(weight);
  const waterProgressPct = Math.min(Math.round(((loggedWaterMl / 1000) / targetWaterL) * 100), 100);

  const mealCards: Array<{ key: 'breakfast' | 'lunch' | 'dinner' | 'snack'; label: string; icon: string; color: string }> = [
    { key: 'breakfast', label: 'Breakfast Fuel', icon: '🌅', color: 'from-amber-500/20 to-orange-500/10' },
    { key: 'lunch', label: 'Mid-Day Lunch', icon: '☀️', color: 'from-emerald-500/20 to-teal-500/10' },
    { key: 'dinner', label: 'Evening Dinner', icon: '🌙', color: 'from-blue-500/20 to-indigo-500/10' },
    { key: 'snack', label: 'Energy Snack & Recovery', icon: '⚡', color: 'from-purple-500/20 to-pink-500/10' },
  ];

  return (
    <div className="space-y-8 p-4 md:p-8 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 text-xs font-bold text-emerald-400">
            <Sparkles className="h-3 w-3" /> Personalized Nutritional Science
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-white mt-1">
            Nutrition & Metabolic Fuel Plan
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Mifflin-St Jeor TDEE calibration • Dietary style: <span className="text-white font-medium">{profile?.dietary_preferences || 'Standard Balanced'}</span> • Allergies: <span className="text-white font-medium">{profile?.food_allergies || 'None'}</span>
          </p>
        </div>

        <button
          onClick={handleGenerate}
          disabled={generating}
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-5 py-2.5 text-xs font-bold text-zinc-950 shadow-lg shadow-emerald-500/20 hover:from-emerald-400 hover:to-teal-400 active:scale-95 transition-all disabled:opacity-50"
        >
          {generating ? (
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-zinc-950 border-t-transparent" />
          ) : (
            <RefreshCw className="h-4 w-4" />
          )}
          <span>{generating ? 'Calculating Plan...' : 'Regenerate Nutrition Plan'}</span>
        </button>
      </div>

      {/* Metabolic Calibration Cards (BMI, BMR, TDEE, Calorie Target) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {/* BMI Card */}
        <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-5 backdrop-blur-sm">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Screening BMI</span>
            <Scale className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-3">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-white">{currentBMI}</span>
              <span className="rounded-md bg-zinc-800 px-2 py-0.5 text-[11px] font-semibold text-emerald-400">
                {bmiCategory}
              </span>
            </div>
            <p className="mt-2 text-xs text-zinc-400">Height: {height}cm • Weight: {weight}kg</p>
          </div>
        </div>

        {/* BMR Card */}
        <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-5 backdrop-blur-sm">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Basal Rate (BMR)</span>
            <Flame className="h-4 w-4 text-amber-400" />
          </div>
          <div className="mt-3">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-white">{bmr}</span>
              <span className="text-xs font-semibold text-zinc-400">kcal/day</span>
            </div>
            <p className="mt-2 text-xs text-zinc-400">Resting cellular expenditure</p>
          </div>
        </div>

        {/* TDEE Card */}
        <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-5 backdrop-blur-sm">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Daily Expenditure (TDEE)</span>
            <Flame className="h-4 w-4 text-orange-400" />
          </div>
          <div className="mt-3">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-white">{tdee}</span>
              <span className="text-xs font-semibold text-zinc-400">kcal/day</span>
            </div>
            <p className="mt-2 text-xs text-zinc-400">Includes {freqDays}x weekly training volume</p>
          </div>
        </div>

        {/* Target Daily Calories */}
        <div className="rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-emerald-950/20 to-zinc-900 p-5 backdrop-blur-sm">
          <div className="flex items-center justify-between text-emerald-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Target Intake Budget</span>
            <Apple className="h-4 w-4" />
          </div>
          <div className="mt-3">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-white">{targetCalories}</span>
              <span className="text-xs font-semibold text-emerald-400">kcal/day</span>
            </div>
            <p className="mt-2 text-xs text-zinc-300 font-medium">Goal: {goal}</p>
          </div>
        </div>
      </div>

      {/* Macronutrient Distribution & Hydration Tracking Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Macro Targets */}
        <div className="lg:col-span-2 rounded-3xl border border-zinc-800/80 bg-zinc-900/50 p-6 backdrop-blur-sm space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <PieIcon className="h-4 w-4 text-emerald-400" />
                Target Macronutrient Profile
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">Optimized split for {goal}</p>
            </div>
            <span className="text-xs font-bold text-zinc-300 bg-zinc-800 px-3 py-1 rounded-xl">
              100% Calculated
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Protein */}
            <div className="p-4 rounded-2xl bg-zinc-950/70 border border-zinc-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-emerald-400">Protein</span>
                <span className="text-xs text-zinc-400">4 kcal/g</span>
              </div>
              <p className="text-2xl font-black text-white">{targetMacros.protein_g}g</p>
              <div className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full w-full" />
              </div>
              <p className="text-[11px] text-zinc-400">Chicken breast, salmon, eggs, tofu, Greek yogurt</p>
            </div>

            {/* Carbohydrates */}
            <div className="p-4 rounded-2xl bg-zinc-950/70 border border-zinc-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-teal-400">Complex Carbs</span>
                <span className="text-xs text-zinc-400">4 kcal/g</span>
              </div>
              <p className="text-2xl font-black text-white">{targetMacros.carbs_g}g</p>
              <div className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden">
                <div className="h-full bg-teal-500 rounded-full w-full" />
              </div>
              <p className="text-[11px] text-zinc-400">Rolled oats, sweet potatoes, quinoa, brown rice, berries</p>
            </div>

            {/* Healthy Fats */}
            <div className="p-4 rounded-2xl bg-zinc-950/70 border border-zinc-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-amber-400">Healthy Fats</span>
                <span className="text-xs text-zinc-400">9 kcal/g</span>
              </div>
              <p className="text-2xl font-black text-white">{targetMacros.fat_g}g</p>
              <div className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden">
                <div className="h-full bg-amber-500 rounded-full w-full" />
              </div>
              <p className="text-[11px] text-zinc-400">Extra virgin olive oil, avocados, walnuts, chia seeds</p>
            </div>
          </div>
        </div>

        {/* Hydration Tracker */}
        <div className="rounded-3xl border border-zinc-800/80 bg-zinc-900/50 p-6 backdrop-blur-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Droplets className="h-4 w-4 text-teal-400" />
                Hydration Tracker
              </h3>
              <span className="text-xs font-semibold text-teal-400 bg-teal-500/10 px-2 py-0.5 rounded-lg">
                {targetWaterL}L Target
              </span>
            </div>

            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-white">{(loggedWaterMl / 1000).toFixed(2)}</span>
              <span className="text-xs font-semibold text-zinc-400">/ {targetWaterL} Liters</span>
            </div>

            <div className="mt-3 h-3 w-full rounded-full bg-zinc-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-teal-500 to-cyan-400 rounded-full transition-all duration-300"
                style={{ width: `${waterProgressPct}%` }}
              />
            </div>
            <p className="text-xs text-zinc-400 mt-2 font-medium">
              {waterProgressPct}% of recommended cellular hydration achieved today
            </p>
          </div>

          <div className="mt-6 flex items-center gap-2">
            <button
              onClick={() => handleAddWater(250)}
              className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 py-2 text-xs font-semibold text-white transition-colors"
            >
              <Plus className="h-3.5 w-3.5 text-teal-400" />
              <span>+250 ml</span>
            </button>
            <button
              onClick={() => handleAddWater(500)}
              className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 py-2 text-xs font-semibold text-white transition-colors"
            >
              <Plus className="h-3.5 w-3.5 text-teal-400" />
              <span>+500 ml</span>
            </button>
            <button
              onClick={() => setLoggedWaterMl(0)}
              className="rounded-xl bg-zinc-950 px-3 py-2 text-xs text-zinc-400 hover:text-zinc-200"
              title="Reset today's water"
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* Suggested Meal Schedule (Breakfast, Lunch, Dinner, Snack) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Utensils className="h-4 w-4 text-emerald-400" />
            Daily Meal Recommendations
          </h3>
          <span className="text-xs text-zinc-400">
            {nutrition?.plan_name || 'Standard Nutritional Schedule'}
          </span>
        </div>

        {nutrition?.meals ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {mealCards.map(({ key, label, icon, color }) => {
              const meal = nutrition.meals[key];
              if (!meal) return null;

              return (
                <div
                  key={key}
                  className="rounded-3xl border border-zinc-800/80 bg-zinc-900/60 p-5 backdrop-blur-sm space-y-4 hover:border-zinc-700 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="text-xl">{icon}</span>
                      <div>
                        <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                          {label}
                        </span>
                        <h4 className="text-sm font-bold text-white">{meal.name}</h4>
                      </div>
                    </div>
                    <span className="rounded-xl bg-zinc-800 border border-zinc-700/80 px-2.5 py-1 text-xs font-bold text-emerald-400">
                      {meal.calories} kcal
                    </span>
                  </div>

                  {/* Meal items */}
                  <div className="rounded-2xl bg-zinc-950/70 p-3.5 border border-zinc-800/60 space-y-1.5">
                    <p className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                      Ingredients & Portions:
                    </p>
                    <ul className="space-y-1 text-xs text-zinc-300">
                      {meal.items.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-emerald-400 mt-0.5">•</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Macronutrients breakdown */}
                  <div className="flex items-center justify-between text-xs pt-1 border-t border-zinc-800/80 text-zinc-400">
                    <div>Protein: <span className="text-white font-bold">{meal.protein_g}g</span></div>
                    <div>Carbs: <span className="text-white font-bold">{meal.carbs_g}g</span></div>
                    <div>Fat: <span className="text-white font-bold">{meal.fat_g}g</span></div>
                  </div>

                  {meal.recipe_tip && (
                    <p className="text-[11px] text-zinc-400 italic">
                      Tip: {meal.recipe_tip}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-zinc-800 p-8 text-center">
            <Utensils className="h-10 w-10 text-zinc-400 mx-auto mb-2" />
            <p className="text-sm font-semibold text-zinc-300">No meal schedule generated yet</p>
            <button
              onClick={handleGenerate}
              className="mt-4 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-zinc-950 hover:bg-emerald-400"
            >
              Generate AI Meal Schedule
            </button>
          </div>
        )}
      </div>

      {/* Evidence-Based Dietetic Tips & Medical Disclaimer */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {nutrition?.tips && nutrition.tips.length > 0 && (
          <div className="md:col-span-2 rounded-2xl bg-zinc-900/60 border border-zinc-800/80 p-5 space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5" /> Nutritional Guidelines
            </p>
            <ul className="space-y-1.5 text-xs text-zinc-300">
              {nutrition.tips.map((t, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="rounded-2xl bg-zinc-950/90 border border-zinc-800/80 p-5 space-y-2 text-xs text-zinc-400">
          <div className="flex items-center gap-1.5 text-zinc-300 font-semibold">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <span>Health & Safety Notice</span>
          </div>
          <p>
            Caloric calculations and meal recommendations are educational estimates based on Mifflin-St Jeor formulations. Always adjust based on personal biofeedback, consult a registered dietitian for clinical dietary conditions, and never attempt unsafe restrictive eating.
          </p>
        </div>
      </div>
    </div>
  );
};
