import React, { useState } from 'react';
import {
  Zap,
  Sparkles,
  Dumbbell,
  Utensils,
  TrendingUp,
  Brain,
  MessageSquare,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  ChevronRight,
  Flame,
  Scale,
  Award,
  Play,
  Activity,
  Heart,
  Droplets,
} from 'lucide-react';
import { calculateBMI, getBMICategory, calculateBMR, calculateTDEE, calculateTargetCalories } from '../utils/fitness_math';

interface LandingPageProps {
  onOpenAuth: () => void;
  onTryDemo: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onOpenAuth, onTryDemo }) => {
  // Interactive mini-calculator on landing page
  const [calcWeight, setCalcWeight] = useState(75);
  const [calcHeight, setCalcHeight] = useState(178);
  const [calcAge, setCalcAge] = useState(26);
  const [calcGoal, setCalcGoal] = useState('Muscle Gain');

  const liveBMI = calculateBMI(calcWeight, calcHeight);
  const liveBMICat = getBMICategory(liveBMI);
  const liveBMR = calculateBMR(calcWeight, calcHeight, calcAge, 'Male');
  const liveTDEE = calculateTDEE(liveBMR, 4);
  const liveCalories = calculateTargetCalories(liveTDEE, calcGoal);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 selection:bg-emerald-500/30 selection:text-emerald-300">
      {/* Website Top Navigation */}
      <header className="sticky top-0 z-50 border-b border-zinc-800/80 bg-zinc-950/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-zinc-950 shadow-lg shadow-emerald-500/20 font-bold">
              <Zap className="h-6 w-6 fill-current" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-lg tracking-tight text-white">
                  FITNESS<span className="text-emerald-400">AI</span>
                </span>
                <span className="rounded-full bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-semibold text-emerald-400 uppercase tracking-wider">
                  Web Edition
                </span>
              </div>
              <p className="text-[11px] text-zinc-400 font-medium">AI Personal Fitness Coach Website</p>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-zinc-400">
            <a href="#features" className="hover:text-emerald-400 transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-emerald-400 transition-colors">How It Works</a>
            <a href="#calculator" className="hover:text-emerald-400 transition-colors">Free Calculator</a>
            <a href="#ai-tech" className="hover:text-emerald-400 transition-colors">AI & ML Engine</a>
          </nav>

          <div className="flex items-center gap-3">
            <button
              onClick={onOpenAuth}
              className="text-xs sm:text-sm font-semibold text-zinc-300 hover:text-white px-3 py-2 transition-colors"
            >
              Sign In
            </button>
            <button
              onClick={onTryDemo}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-2.5 text-xs sm:text-sm font-bold text-zinc-950 shadow-lg shadow-emerald-500/25 hover:from-emerald-400 hover:to-teal-400 active:scale-95 transition-all"
            >
              <Sparkles className="h-4 w-4" />
              <span>Launch Demo</span>
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-16 pb-24 md:pt-24 md:pb-32">
        {/* Background ambient radial gradients */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] bg-emerald-500/15 rounded-full blur-[140px] pointer-events-none" />
        <div className="absolute top-1/3 right-10 w-96 h-96 bg-teal-500/10 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/10 border border-emerald-500/30 px-4 py-1.5 text-xs font-semibold text-emerald-300 shadow-sm">
              <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
              <span>Next-Generation Virtual Fitness Intelligence</span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-tight">
              Your Personal AI <br />
              <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
                Fitness & Nutrition Coach
              </span>
            </h1>

            <p className="text-base sm:text-lg text-zinc-400 max-w-2xl mx-auto leading-relaxed">
              Experience a full-stack, scientifically backed web platform that synthesizes customized workout routines, dietetic meal plans, and real-time progress analytics using <strong>Advanced Neural AI</strong> and <strong>Scikit-Learn Machine Learning</strong>.
            </p>

            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
              <button
                onClick={onTryDemo}
                className="w-full sm:w-auto flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 px-8 py-4 text-sm font-bold text-zinc-950 shadow-xl shadow-emerald-500/30 hover:from-emerald-400 hover:to-teal-400 active:scale-95 transition-all"
              >
                <span>Enter Live Coach Website</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                onClick={onOpenAuth}
                className="w-full sm:w-auto flex items-center justify-center gap-2 rounded-2xl bg-zinc-900 hover:bg-zinc-800/80 border border-zinc-700/80 px-8 py-4 text-sm font-semibold text-white transition-all"
              >
                <span>Create New Account</span>
              </button>
            </div>

            {/* Key trust indicators */}
            <div className="pt-8 flex flex-wrap items-center justify-center gap-6 sm:gap-10 text-xs text-zinc-400">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                <span>Stateless JWT & SQLite</span>
              </div>
              <div className="flex items-center gap-2">
                <Brain className="h-4 w-4 text-teal-400" />
                <span>Scikit-Learn ML Model</span>
              </div>
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-cyan-400" />
                <span>Adaptive AI Sports Engine</span>
              </div>
            </div>
          </div>

          {/* Interactive Feature Snapshot Preview */}
          <div className="mt-16 rounded-3xl border border-zinc-800 bg-zinc-900/60 p-4 sm:p-6 shadow-2xl backdrop-blur-xl max-w-5xl mx-auto">
            <div className="flex items-center justify-between pb-4 border-b border-zinc-800/80 text-xs text-zinc-400">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-red-500/80" />
                <span className="h-3 w-3 rounded-full bg-amber-500/80" />
                <span className="h-3 w-3 rounded-full bg-emerald-500/80" />
                <span className="ml-2 font-mono text-zinc-300">https://fitnessai.coach/dashboard</span>
              </div>
              <span className="rounded-md bg-emerald-500/10 text-emerald-400 px-2 py-0.5 text-[10px] font-semibold">
                Live Web Preview
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6">
              <div className="p-4 rounded-2xl bg-zinc-950/80 border border-zinc-800 space-y-1">
                <div className="flex items-center justify-between text-zinc-400">
                  <span className="text-xs font-semibold">Personalized Training</span>
                  <Dumbbell className="h-4 w-4 text-emerald-400" />
                </div>
                <p className="text-xl font-bold text-white">4-Day Muscle Split</p>
                <p className="text-xs text-zinc-400">Dumbbells • 45m sessions • Sets & Reps</p>
              </div>

              <div className="p-4 rounded-2xl bg-zinc-950/80 border border-zinc-800 space-y-1">
                <div className="flex items-center justify-between text-zinc-400">
                  <span className="text-xs font-semibold">Metabolic Nutrition</span>
                  <Utensils className="h-4 w-4 text-teal-400" />
                </div>
                <p className="text-xl font-bold text-white">3,052 kcal Target</p>
                <p className="text-xs text-zinc-400">267g Protein • 343g Carbs • 68g Fat</p>
              </div>

              <div className="p-4 rounded-2xl bg-zinc-950/80 border border-zinc-800 space-y-1">
                <div className="flex items-center justify-between text-zinc-400">
                  <span className="text-xs font-semibold">Conversational AI</span>
                  <MessageSquare className="h-4 w-4 text-cyan-400" />
                </div>
                <p className="text-xl font-bold text-white">24/7 Virtual Coach</p>
                <p className="text-xs text-zinc-400">Form cues • Recovery advice • Safe limits</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Free Calculator Widget */}
      <section id="calculator" className="py-20 border-y border-zinc-800/80 bg-zinc-900/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center space-y-3 mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              Interactive Web Tool
            </span>
            <h2 className="text-3xl font-extrabold text-white">
              Instant Biometric & Calorie Screening
            </h2>
            <p className="text-sm text-zinc-400">
              Test our sports-science calculation algorithms right now on the web without logging in.
            </p>
          </div>

          <div className="max-w-4xl mx-auto rounded-3xl border border-zinc-800 bg-zinc-900/80 p-6 md:p-8 backdrop-blur-xl shadow-2xl">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
              {/* Sliders and inputs */}
              <div className="space-y-5">
                <div>
                  <div className="flex justify-between text-xs font-semibold text-zinc-300 mb-1.5">
                    <span>Body Weight (kg)</span>
                    <span className="text-emerald-400 font-bold">{calcWeight} kg</span>
                  </div>
                  <input
                    type="range"
                    min="45"
                    max="140"
                    value={calcWeight}
                    onChange={(e) => setCalcWeight(Number(e.target.value))}
                    className="w-full accent-emerald-500 cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold text-zinc-300 mb-1.5">
                    <span>Height (cm)</span>
                    <span className="text-emerald-400 font-bold">{calcHeight} cm</span>
                  </div>
                  <input
                    type="range"
                    min="140"
                    max="210"
                    value={calcHeight}
                    onChange={(e) => setCalcHeight(Number(e.target.value))}
                    className="w-full accent-emerald-500 cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold text-zinc-300 mb-1.5">
                    <span>Age (Years)</span>
                    <span className="text-emerald-400 font-bold">{calcAge} years</span>
                  </div>
                  <input
                    type="range"
                    min="16"
                    max="80"
                    value={calcAge}
                    onChange={(e) => setCalcAge(Number(e.target.value))}
                    className="w-full accent-emerald-500 cursor-pointer"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    Target Fitness Goal
                  </label>
                  <select
                    value={calcGoal}
                    onChange={(e) => setCalcGoal(e.target.value)}
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-950 p-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
                  >
                    <option value="Weight Loss">Weight Loss (-500 kcal deficit)</option>
                    <option value="Fat Loss">Fat Loss (-500 kcal deficit)</option>
                    <option value="Muscle Gain">Muscle Gain (+350 kcal surplus)</option>
                    <option value="Strength">Strength (+200 kcal surplus)</option>
                    <option value="Endurance">Endurance (+150 kcal surplus)</option>
                    <option value="General Fitness">General Fitness (Maintenance)</option>
                  </select>
                </div>
              </div>

              {/* Real-time Computed Results */}
              <div className="rounded-2xl bg-zinc-950 p-6 border border-zinc-800 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
                  <span className="text-xs text-zinc-400">Screening BMI</span>
                  <div className="text-right">
                    <span className="text-lg font-bold text-white">{liveBMI} </span>
                    <span className="text-xs text-emerald-400 font-semibold">({liveBMICat})</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
                  <span className="text-xs text-zinc-400">Basal Metabolic Rate (BMR)</span>
                  <span className="text-sm font-bold text-white">{liveBMR} kcal/day</span>
                </div>

                <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
                  <span className="text-xs text-zinc-400">Total Expenditure (TDEE)</span>
                  <span className="text-sm font-bold text-white">{liveTDEE} kcal/day</span>
                </div>

                <div className="pt-1">
                  <span className="text-xs text-zinc-400 block mb-1">Recommended Daily Calorie Budget:</span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-extrabold text-emerald-400">{liveCalories}</span>
                    <span className="text-xs text-zinc-400">kcal/day</span>
                  </div>
                </div>

                <button
                  onClick={onTryDemo}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 py-3 text-xs font-bold text-zinc-950 transition-all mt-4"
                >
                  <span>Build My Full Plan in Dashboard</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Website Features */}
      <section id="features" className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center space-y-3 mb-16">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              Complete Capabilities
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
              Everything You Need in One Modern Website
            </h2>
            <p className="text-sm text-zinc-400">
              Seamlessly integrates advanced conversational AI, machine learning recommendation algorithms, and full database persistence.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="rounded-3xl border border-zinc-800/80 bg-zinc-900/40 p-8 space-y-4 hover:border-emerald-500/40 transition-colors">
              <div className="h-12 w-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                <Dumbbell className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-white">AI Workout Generator</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Generates complete 7-day training splits respecting available equipment (No equipment, Dumbbells, Gym machines), session duration, and injury restrictions with sets, reps, and warm-ups.
              </p>
            </div>

            <div className="rounded-3xl border border-zinc-800/80 bg-zinc-900/40 p-8 space-y-4 hover:border-emerald-500/40 transition-colors">
              <div className="h-12 w-12 rounded-2xl bg-teal-500/10 text-teal-400 flex items-center justify-center">
                <Brain className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-white">Scikit-Learn ML Model</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Trained supervised Random Forest and distance-based matching algorithms recommend the ideal training style (Hypertrophy, HIIT, Calisthenics, Functional) tailored to your biometric feature vector.
              </p>
            </div>

            <div className="rounded-3xl border border-zinc-800/80 bg-zinc-900/40 p-8 space-y-4 hover:border-emerald-500/40 transition-colors">
              <div className="h-12 w-12 rounded-2xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center">
                <Utensils className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-white">Scientific Nutrition Plans</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Calculates daily calorie needs, macronutrient grams (Protein, Carbs, Fats), and suggests structured breakfast, lunch, dinner, and recovery snacks with hydration reminders.
              </p>
            </div>

            <div className="rounded-3xl border border-zinc-800/80 bg-zinc-900/40 p-8 space-y-4 hover:border-emerald-500/40 transition-colors">
              <div className="h-12 w-12 rounded-2xl bg-purple-500/10 text-purple-400 flex items-center justify-center">
                <MessageSquare className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-white">24/7 Virtual AI Coach</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Conversational assistant that understands your profile in context. Ask about progressive overload, meal timing, or exercise form cues anytime.
              </p>
            </div>

            <div className="rounded-3xl border border-zinc-800/80 bg-zinc-900/40 p-8 space-y-4 hover:border-emerald-500/40 transition-colors">
              <div className="h-12 w-12 rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
                <TrendingUp className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-white">Visual Progress Analytics</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Interactive Recharts graphs visualize weight trajectories and workout consistency over time, backed by an SQLite database with full CRUD capabilities.
              </p>
            </div>

            <div className="rounded-3xl border border-zinc-800/80 bg-zinc-900/40 p-8 space-y-4 hover:border-emerald-500/40 transition-colors">
              <div className="h-12 w-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-white">Security & Data Ownership</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                All records enforce strict user ownership with bcrypt encrypted passwords and stateless JWT authentication. Includes full database export and deletion safeguards.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Website Footer */}
      <footer className="border-t border-zinc-800/80 bg-zinc-950 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-8 border-b border-zinc-800/80">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-zinc-950 font-bold">
                <Zap className="h-5 w-5 fill-current" />
              </div>
              <span className="font-extrabold text-base tracking-tight text-white">
                FITNESS<span className="text-emerald-400">AI</span>
              </span>
            </div>

            <p className="text-xs text-zinc-400 text-center md:text-right max-w-lg">
              Educational AI Personal Fitness Coach Website. Not a substitute for professional medical diagnosis or personalized dietary therapy.
            </p>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-zinc-400 gap-4">
            <p>&copy; {new Date().getFullYear()} AI Personal Fitness Coach. All rights reserved.</p>
            <div className="flex items-center gap-6">
              <button onClick={onOpenAuth} className="hover:text-white transition-colors">Account Login</button>
              <button onClick={onTryDemo} className="hover:text-emerald-400 transition-colors">Live Web Demo</button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
