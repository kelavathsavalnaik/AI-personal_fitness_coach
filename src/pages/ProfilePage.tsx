import React, { useState } from 'react';
import {
  UserCheck,
  Scale,
  Dumbbell,
  Clock,
  Heart,
  Save,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  FitnessProfile,
  FitnessLevel,
  FitnessGoal,
  AvailableEquipment,
  WorkoutDuration,
  WorkoutFrequency,
} from '../types';
import { calculateBMI, getBMICategory } from '../utils/fitness_math';

export const ProfilePage: React.FC = () => {
  const { user, profile, updateProfile } = useAuth();

  const [fullName, setFullName] = useState(profile?.full_name || user?.name || '');
  const [age, setAge] = useState(profile?.age ? String(profile.age) : '26');
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other'>(profile?.gender || 'Male');
  const [height, setHeight] = useState(profile?.height ? String(profile.height) : '175');
  const [weight, setWeight] = useState(profile?.weight ? String(profile.weight) : '72');
  const [fitnessLevel, setFitnessLevel] = useState<FitnessLevel>(profile?.fitness_level || 'Beginner');
  const [fitnessGoal, setFitnessGoal] = useState<FitnessGoal>(profile?.fitness_goal || 'General Fitness');
  const [medicalConditions, setMedicalConditions] = useState(profile?.medical_conditions || '');
  const [exerciseRestrictions, setExerciseRestrictions] = useState(profile?.exercise_restrictions || '');
  const [equipment, setEquipment] = useState<AvailableEquipment>(profile?.equipment || 'Dumbbells');
  const [duration, setDuration] = useState<WorkoutDuration>(profile?.workout_duration || '45 minutes');
  const [frequency, setFrequency] = useState<WorkoutFrequency>(profile?.workout_frequency || '3 days per week');
  const [dietaryPrefs, setDietaryPrefs] = useState(profile?.dietary_preferences || 'Standard Balanced');
  const [allergies, setAllergies] = useState(profile?.food_allergies || 'None');

  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const numWeight = Number(weight) || 70;
  const numHeight = Number(height) || 170;
  const liveBMI = calculateBMI(numWeight, numHeight);
  const liveBMICategory = getBMICategory(liveBMI);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    setErrorMsg(null);

    const numAge = Number(age);
    if (numAge < 12 || numAge > 120) {
      setErrorMsg('Age must be between 12 and 120.');
      return;
    }

    if (numHeight < 90 || numHeight > 260) {
      setErrorMsg('Height must be between 90cm and 260cm.');
      return;
    }

    if (numWeight < 30 || numWeight > 350) {
      setErrorMsg('Weight must be between 30kg and 350kg.');
      return;
    }

    setSaving(true);
    try {
      await updateProfile({
        full_name: fullName.trim(),
        age: numAge,
        gender,
        height: numHeight,
        weight: numWeight,
        fitness_level: fitnessLevel,
        fitness_goal: fitnessGoal,
        medical_conditions: medicalConditions.trim(),
        exercise_restrictions: exerciseRestrictions.trim(),
        equipment,
        workout_duration: duration,
        workout_frequency: frequency,
        dietary_preferences: dietaryPrefs.trim(),
        food_allergies: allergies.trim(),
      });
      setStatusMsg('Fitness Profile updated and synchronized with SQLite database!');
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to save profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8 p-4 md:p-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="rounded-full bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 text-xs font-bold text-emerald-400">
            Athlete Configuration
          </span>
          <h2 className="text-2xl md:text-3xl font-extrabold text-white mt-1">
            Personal Fitness Profile
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Your biometrics and preferences directly feed the Adaptive Neural AI and Scikit-Learn recommendation models.
          </p>
        </div>

        {/* Live BMI badge */}
        <div className="flex items-center gap-3 bg-zinc-900/90 border border-zinc-800 p-3 rounded-2xl">
          <Scale className="h-5 w-5 text-emerald-400" />
          <div>
            <p className="text-[10px] uppercase font-bold text-zinc-400">Calculated BMI</p>
            <p className="text-sm font-bold text-white">
              {liveBMI} <span className="text-xs text-emerald-400 font-semibold">({liveBMICategory})</span>
            </p>
          </div>
        </div>
      </div>

      {statusMsg && (
        <div className="flex items-center gap-2.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 p-4 text-xs font-medium text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>{statusMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="flex items-center gap-2.5 rounded-2xl bg-red-500/10 border border-red-500/30 p-4 text-xs font-medium text-red-400">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Section 1: Personal Biometrics */}
        <div className="rounded-3xl border border-zinc-800/80 bg-zinc-900/60 p-6 backdrop-blur-sm space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <UserCheck className="h-4 w-4 text-emerald-400" />
            1. Personal Information & Biometrics
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 p-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                Age *
              </label>
              <input
                type="number"
                min="12"
                max="120"
                required
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 p-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                Gender *
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as any)}
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 p-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                Height (cm) *
              </label>
              <input
                type="number"
                min="90"
                max="260"
                required
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 p-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                Current Weight (kg) *
              </label>
              <input
                type="number"
                step="0.1"
                min="30"
                max="350"
                required
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 p-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Goals & Experience */}
        <div className="rounded-3xl border border-zinc-800/80 bg-zinc-900/60 p-6 backdrop-blur-sm space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Dumbbell className="h-4 w-4 text-emerald-400" />
            2. Fitness Level & Primary Goal
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                Current Fitness Experience Tier *
              </label>
              <select
                value={fitnessLevel}
                onChange={(e) => setFitnessLevel(e.target.value as FitnessLevel)}
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 p-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
              >
                <option value="Beginner">Beginner (0-6 months training)</option>
                <option value="Intermediate">Intermediate (6-24 months consistent)</option>
                <option value="Advanced">Advanced (2+ years dedicated)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                Primary Goal *
              </label>
              <select
                value={fitnessGoal}
                onChange={(e) => setFitnessGoal(e.target.value as FitnessGoal)}
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 p-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
              >
                <option value="Weight Loss">Weight Loss</option>
                <option value="Muscle Gain">Muscle Gain (Hypertrophy)</option>
                <option value="Fat Loss">Fat Loss & Leaning Out</option>
                <option value="Strength">Max Strength & Power</option>
                <option value="Endurance">Stamina & Cardiovascular Endurance</option>
                <option value="General Fitness">General Fitness & Longevity</option>
              </select>
            </div>
          </div>
        </div>

        {/* Section 3: Training Logistics & Equipment */}
        <div className="rounded-3xl border border-zinc-800/80 bg-zinc-900/60 p-6 backdrop-blur-sm space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Clock className="h-4 w-4 text-emerald-400" />
            3. Workout Preferences & Hardware Access
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                Available Equipment *
              </label>
              <select
                value={equipment}
                onChange={(e) => setEquipment(e.target.value as AvailableEquipment)}
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 p-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
              >
                <option value="No equipment">No equipment (Bodyweight calisthenics)</option>
                <option value="Dumbbells">Dumbbells</option>
                <option value="Resistance bands">Resistance bands</option>
                <option value="Gym equipment">Gym equipment</option>
                <option value="Full gym access">Full gym access (Barbells, machines, cables)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                Workout Duration *
              </label>
              <select
                value={duration}
                onChange={(e) => setDuration(e.target.value as WorkoutDuration)}
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 p-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
              >
                <option value="30 minutes">30 minutes</option>
                <option value="45 minutes">45 minutes</option>
                <option value="60 minutes">60 minutes</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                Workout Frequency *
              </label>
              <select
                value={frequency}
                onChange={(e) => setFrequency(e.target.value as WorkoutFrequency)}
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 p-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
              >
                <option value="2 days per week">2 days per week</option>
                <option value="3 days per week">3 days per week</option>
                <option value="4 days per week">4 days per week</option>
                <option value="5 days per week">5 days per week</option>
                <option value="6 days per week">6 days per week</option>
              </select>
            </div>
          </div>
        </div>

        {/* Section 4: Medical & Restrictions & Dietary */}
        <div className="rounded-3xl border border-zinc-800/80 bg-zinc-900/60 p-6 backdrop-blur-sm space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Heart className="h-4 w-4 text-emerald-400" />
            4. Medical Safeguards & Dietary Habits
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                Medical Conditions or Past Injuries (Optional)
              </label>
              <input
                type="text"
                value={medicalConditions}
                onChange={(e) => setMedicalConditions(e.target.value)}
                placeholder="e.g. Lower back pain, mild asthma, previous ACL tear"
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 p-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                Exercise Restrictions (Optional)
              </label>
              <input
                type="text"
                value={exerciseRestrictions}
                onChange={(e) => setExerciseRestrictions(e.target.value)}
                placeholder="e.g. Avoid overhead press, avoid high impact jumping"
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 p-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                Dietary Preferences (Optional)
              </label>
              <input
                type="text"
                value={dietaryPrefs}
                onChange={(e) => setDietaryPrefs(e.target.value)}
                placeholder="e.g. High protein, Mediterranean, Vegetarian, Keto"
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 p-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                Food Allergies or Intolerances (Optional)
              </label>
              <input
                type="text"
                value={allergies}
                onChange={(e) => setAllergies(e.target.value)}
                placeholder="e.g. Peanuts, Shellfish, Lactose, Gluten, None"
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 p-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex items-center justify-end">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 px-8 py-3.5 text-sm font-bold text-zinc-950 shadow-xl shadow-emerald-500/20 hover:from-emerald-400 hover:to-teal-400 transition-all active:scale-95 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            <span>{saving ? 'Synchronizing Database...' : 'Save Fitness Profile'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
