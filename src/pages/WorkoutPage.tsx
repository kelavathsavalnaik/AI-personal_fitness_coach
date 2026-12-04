import React, { useState, useEffect } from 'react';
import {
  Dumbbell,
  Sparkles,
  Brain,
  CheckCircle2,
  Circle,
  Clock,
  RotateCcw,
  History,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Activity,
  Flame,
  Check,
  Plus,
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { WorkoutPlan, DayWorkout, ExerciseItem, MLRecommendation } from '../types';

export const WorkoutPage: React.FC = () => {
  const { profile } = useAuth();
  const [plans, setPlans] = useState<WorkoutPlan[]>([]);
  const [activePlan, setActivePlan] = useState<WorkoutPlan | null>(null);
  const [mlData, setMlData] = useState<MLRecommendation | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [customNotes, setCustomNotes] = useState('');
  const [showGenModal, setShowGenModal] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [expandedDay, setExpandedDay] = useState<string>('Monday');

  const loadData = async () => {
    try {
      setLoading(true);
      const [workoutsRes, mlRes] = await Promise.allSettled([
        api.getWorkouts(),
        api.getMLRecommendations(),
      ]);

      if (workoutsRes.status === 'fulfilled' && workoutsRes.value.plans) {
        setPlans(workoutsRes.value.plans);
        const currentActive = workoutsRes.value.plans.find((p) => p.status === 'active') || workoutsRes.value.plans[0] || null;
        setActivePlan(currentActive);
      }

      if (mlRes.status === 'fulfilled' && mlRes.value.recommendation) {
        setMlData(mlRes.value.recommendation);
      }
    } catch (err) {
      console.error('Failed to load workouts:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleGenerate = async () => {
    if (!profile) {
      alert('Please fill out your fitness profile first!');
      return;
    }
    setGenerating(true);
    setStatusMsg(null);
    try {
      const res = await api.generateWorkout(customNotes);
      setStatusMsg(res.status_info || 'Plan successfully created!');
      setShowGenModal(false);
      setCustomNotes('');
      await loadData();
    } catch (err: any) {
      alert('Failed to generate workout: ' + err.message);
    } finally {
      setGenerating(false);
    }
  };

  const handleToggleExercise = async (dayIndex: number, exerciseIndex: number) => {
    if (!activePlan) return;
    const newSchedule = [...activePlan.schedule];
    const targetDay = newSchedule[dayIndex];
    if (!targetDay || !targetDay.exercises) return;

    const exercise = targetDay.exercises[exerciseIndex];
    const nextStatus = !exercise.completed;
    exercise.completed = nextStatus;

    // Check if entire day is completed
    targetDay.completed = targetDay.exercises.every((ex) => ex.completed);

    const updatedPlan: WorkoutPlan = {
      ...activePlan,
      schedule: newSchedule,
    };
    setActivePlan(updatedPlan);

    // Save plan update to database
    await api.updateWorkout(activePlan.id, { schedule: newSchedule });

    // Also log this exercise completion into SQLite workout_logs if marked complete
    if (nextStatus) {
      await api.logWorkout({
        workout_plan_id: activePlan.id,
        exercise_name: exercise.name,
        sets: exercise.sets,
        repetitions: exercise.reps,
        duration: targetDay.estimated_minutes || 45,
        completion_status: 'completed',
        notes: `Logged from ${targetDay.day} workout plan`,
      }).catch((e) => console.warn('Could not log workout exercise:', e));
    }
  };

  const handleToggleDayComplete = async (dayIndex: number) => {
    if (!activePlan) return;
    const newSchedule = [...activePlan.schedule];
    const targetDay = newSchedule[dayIndex];
    if (!targetDay) return;

    const nextCompleted = !targetDay.completed;
    targetDay.completed = nextCompleted;
    if (targetDay.exercises) {
      targetDay.exercises.forEach((ex) => {
        ex.completed = nextCompleted;
      });
    }

    const updatedPlan: WorkoutPlan = {
      ...activePlan,
      schedule: newSchedule,
    };
    setActivePlan(updatedPlan);

    await api.updateWorkout(activePlan.id, { schedule: newSchedule });

    if (nextCompleted && targetDay.exercises && targetDay.exercises.length > 0) {
      // Log the primary exercise from this day
      const primaryEx = targetDay.exercises[0];
      await api.logWorkout({
        workout_plan_id: activePlan.id,
        exercise_name: primaryEx.name,
        sets: primaryEx.sets,
        repetitions: primaryEx.reps,
        duration: targetDay.estimated_minutes || 45,
        completion_status: 'completed',
        notes: `Completed full ${targetDay.title} routine`,
      }).catch((e) => console.warn('Could not log day routine:', e));
    }
  };

  return (
    <div className="space-y-8 p-4 md:p-8 max-w-7xl mx-auto">
      {/* Top Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 text-xs font-bold text-emerald-400 flex items-center gap-1.5">
              <Sparkles className="h-3 w-3" /> AI Protocol Generator
            </span>
            {statusMsg && (
              <span className="text-xs text-zinc-400 font-medium">({statusMsg})</span>
            )}
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-white mt-1">
            {activePlan ? activePlan.plan_name : 'Personalized Workout Plan'}
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Tailored to your goal: <span className="text-emerald-400 font-semibold">{profile?.fitness_goal || 'General'}</span> • Equipment: <span className="text-zinc-300 font-medium">{profile?.equipment || 'Dumbbells'}</span> • Target Duration: <span className="text-zinc-300 font-medium">{profile?.workout_duration || '45 minutes'}</span>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowHistory(!showHistory)}
            className="flex items-center gap-2 rounded-xl bg-zinc-900 border border-zinc-800 px-4 py-2.5 text-xs font-semibold text-zinc-300 hover:bg-zinc-800 transition-colors"
          >
            <History className="h-4 w-4" />
            <span>Saved Plans ({plans.length})</span>
          </button>

          <button
            onClick={() => setShowGenModal(true)}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-2.5 text-xs font-bold text-zinc-950 shadow-lg shadow-emerald-500/20 hover:from-emerald-400 hover:to-teal-400 transition-all active:scale-95"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Generate New Plan</span>
          </button>
        </div>
      </div>

      {/* History Drawer if toggled */}
      {showHistory && (
        <div className="rounded-3xl border border-zinc-800 bg-zinc-900/90 p-5 shadow-2xl">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <History className="h-4 w-4 text-emerald-400" /> Previous Workout Plans in Database
            </h3>
            <button
              onClick={() => setShowHistory(false)}
              className="text-xs text-zinc-400 hover:text-white"
            >
              Close
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {plans.map((p) => (
              <div
                key={p.id}
                onClick={() => {
                  setActivePlan(p);
                  setShowHistory(false);
                }}
                className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                  activePlan?.id === p.id
                    ? 'bg-emerald-950/20 border-emerald-500/40 text-emerald-300'
                    : 'bg-zinc-950/50 border-zinc-800 hover:border-zinc-700 text-zinc-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase font-bold text-zinc-400">
                    Plan #{p.id} • {p.status}
                  </span>
                  <span className="text-[10px] text-zinc-400">{p.created_at?.split(' ')[0]}</span>
                </div>
                <p className="font-semibold text-sm mt-1 text-white">{p.plan_name}</p>
                <p className="text-xs text-zinc-400 mt-1">
                  {p.fitness_goal} • {p.schedule?.length || 7} days
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Machine Learning Recommendation Banner */}
      {mlData && (
        <div className="rounded-3xl border border-teal-500/30 bg-gradient-to-r from-teal-950/30 via-zinc-900 to-zinc-900 p-6 backdrop-blur-sm">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-teal-500/20 text-teal-300 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider flex items-center gap-1">
                  <Brain className="h-3 w-3" /> Scikit-Learn Model
                </span>
                <span className="text-xs font-semibold text-zinc-400">
                  Predicted Split: <span className="text-white font-medium">{mlData.suggested_split}</span>
                </span>
              </div>
              <h3 className="text-lg font-bold text-white">
                ML Recommended Style: <span className="text-teal-400">{mlData.recommended_style}</span>
              </h3>
              <p className="text-xs text-zinc-400 max-w-2xl">{mlData.rationale}</p>
            </div>

            <div className="flex items-center gap-4 bg-zinc-950/70 p-3.5 rounded-2xl border border-zinc-800/80">
              <div className="text-center">
                <span className="text-2xl font-black text-teal-400">{mlData.confidence}%</span>
                <p className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">
                  Model Match
                </p>
              </div>
              <div className="h-8 w-px bg-zinc-800" />
              <div>
                <p className="text-[11px] font-semibold text-zinc-300">Top Categories:</p>
                <div className="flex flex-wrap gap-1 mt-1">
                  {mlData.focus_categories.map((c, i) => (
                    <span
                      key={i}
                      className="rounded-md bg-zinc-800 px-2 py-0.5 text-[10px] text-zinc-300"
                    >
                      {c}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Schedule View */}
      {loading ? (
        <div className="py-20 text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent" />
          <p className="text-sm text-zinc-400 mt-2">Loading training schedule...</p>
        </div>
      ) : activePlan && activePlan.schedule ? (
        <div className="space-y-4">
          {activePlan.schedule.map((day, dayIndex) => {
            const isExpanded = expandedDay === day.day;
            const completedCount = day.exercises?.filter((e) => e.completed).length || 0;
            const totalCount = day.exercises?.length || 0;

            return (
              <div
                key={dayIndex}
                className={`rounded-3xl border transition-all ${
                  day.completed
                    ? 'border-emerald-500/40 bg-zinc-900/60 shadow-lg shadow-emerald-950/20'
                    : day.is_rest
                    ? 'border-zinc-800/60 bg-zinc-950/40 opacity-80'
                    : 'border-zinc-800 bg-zinc-900/50'
                }`}
              >
                {/* Day Header Row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between p-5 md:p-6 gap-4">
                  <div className="flex items-start sm:items-center gap-4">
                    <button
                      onClick={() => handleToggleDayComplete(dayIndex)}
                      className={`h-7 w-7 rounded-xl flex items-center justify-center transition-all ${
                        day.completed
                          ? 'bg-emerald-500 text-zinc-950 shadow-md shadow-emerald-500/30'
                          : 'border-2 border-zinc-700 hover:border-emerald-500 text-transparent'
                      }`}
                      title={day.completed ? 'Mark day incomplete' : 'Mark full day complete'}
                    >
                      <Check className="h-4 w-4 stroke-[3]" />
                    </button>

                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                          {day.day}
                        </span>
                        {day.is_rest ? (
                          <span className="rounded-md bg-zinc-800 px-2 py-0.5 text-[10px] font-semibold text-zinc-400">
                            Active Recovery Day
                          </span>
                        ) : (
                          <span className="rounded-md bg-emerald-500/10 text-emerald-300 px-2 py-0.5 text-[10px] font-semibold flex items-center gap-1">
                            <Clock className="h-3 w-3" /> {day.estimated_minutes} mins
                          </span>
                        )}
                        {!day.is_rest && (
                          <span className="text-xs text-zinc-400">
                            ({completedCount}/{totalCount} exercises)
                          </span>
                        )}
                      </div>
                      <h3 className="text-base md:text-lg font-bold text-white mt-0.5">
                        {day.title}
                      </h3>
                      <p className="text-xs text-zinc-400">{day.focus}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setExpandedDay(isExpanded ? '' : day.day)}
                      className="flex items-center gap-1.5 rounded-xl bg-zinc-800/70 hover:bg-zinc-800 px-3 py-1.5 text-xs font-semibold text-zinc-300 transition-colors"
                    >
                      <span>{isExpanded ? 'Hide Details' : 'View Exercises'}</span>
                      {isExpanded ? (
                        <ChevronUp className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Day Details: Warmup, Exercises, Cooldown */}
                {isExpanded && (
                  <div className="border-t border-zinc-800/80 p-5 md:p-6 bg-zinc-950/40 space-y-5">
                    {/* Warm-up */}
                    {day.warmup && day.warmup.length > 0 && (
                      <div className="rounded-2xl bg-zinc-900/60 border border-zinc-800/80 p-4">
                        <p className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5 mb-2">
                          <Flame className="h-3.5 w-3.5" /> Warm-Up Mobility (5-7 mins)
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {day.warmup.map((w, i) => (
                            <span
                              key={i}
                              className="rounded-xl bg-zinc-800/80 border border-zinc-700/60 px-3 py-1 text-xs text-zinc-300"
                            >
                              • {w}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Exercise List */}
                    <div className="space-y-3">
                      <p className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                        Prescribed Exercises
                      </p>
                      {day.exercises && day.exercises.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {day.exercises.map((exercise, exIdx) => (
                            <div
                              key={exIdx}
                              onClick={() => handleToggleExercise(dayIndex, exIdx)}
                              className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                                exercise.completed
                                  ? 'bg-emerald-950/20 border-emerald-500/40'
                                  : 'bg-zinc-900/80 border-zinc-800 hover:border-zinc-700'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-3">
                                <div className="flex items-start gap-3">
                                  <div
                                    className={`mt-0.5 h-5 w-5 rounded-lg flex items-center justify-center transition-colors ${
                                      exercise.completed
                                        ? 'bg-emerald-500 text-zinc-950'
                                        : 'border border-zinc-600 text-transparent'
                                    }`}
                                  >
                                    <Check className="h-3 w-3 stroke-[3]" />
                                  </div>
                                  <div>
                                    <h4
                                      className={`text-sm font-bold ${
                                        exercise.completed
                                          ? 'line-through text-zinc-400'
                                          : 'text-white'
                                      }`}
                                    >
                                      {exercise.name}
                                    </h4>
                                    <p className="text-xs text-zinc-400 mt-0.5">
                                      Target: {exercise.target_muscle}
                                    </p>
                                  </div>
                                </div>

                                <span className="rounded-md bg-zinc-800 px-2 py-0.5 text-[10px] font-semibold text-zinc-300 whitespace-nowrap">
                                  {exercise.equipment}
                                </span>
                              </div>

                              <div className="mt-3 pt-3 border-t border-zinc-800/80 flex items-center justify-between text-xs font-medium text-zinc-300">
                                <div>
                                  <span className="text-zinc-400">Sets: </span>
                                  <span className="font-bold text-emerald-400">{exercise.sets}</span>
                                </div>
                                <div>
                                  <span className="text-zinc-400">Reps: </span>
                                  <span className="font-bold text-white">{exercise.reps}</span>
                                </div>
                                <div>
                                  <span className="text-zinc-400">Rest: </span>
                                  <span className="font-bold text-teal-400">{exercise.rest}</span>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-zinc-400">
                          No heavy compound exercises prescribed today. Focus on walking, light hydration, and deep sleep.
                        </p>
                      )}
                    </div>

                    {/* Cool-down */}
                    {day.cooldown && day.cooldown.length > 0 && (
                      <div className="rounded-2xl bg-zinc-900/60 border border-zinc-800/80 p-4">
                        <p className="text-xs font-bold uppercase tracking-wider text-teal-400 flex items-center gap-1.5 mb-2">
                          <Activity className="h-3.5 w-3.5" /> Cool-Down & Parasympathetic Breathing (5 mins)
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {day.cooldown.map((c, i) => (
                            <span
                              key={i}
                              className="rounded-xl bg-zinc-800/80 border border-zinc-700/60 px-3 py-1 text-xs text-zinc-300"
                            >
                              • {c}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed border-zinc-800 p-12 text-center">
          <Dumbbell className="h-12 w-12 text-zinc-400 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-white">No active training plan</h3>
          <p className="text-xs text-zinc-400 mt-1 max-w-md mx-auto">
            Click the button below to have our Adaptive AI Sports Engine synthesize your custom weekly training plan based on your biometrics.
          </p>
          <button
            onClick={() => setShowGenModal(true)}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-xs font-bold text-zinc-950 hover:bg-emerald-400"
          >
            <Sparkles className="h-4 w-4" />
            <span>Generate Workout Plan</span>
          </button>
        </div>
      )}

      {/* Generate Plan Modal */}
      {showGenModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-lg rounded-3xl border border-zinc-800 bg-zinc-900 p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Generate AI Workout Routine</h3>
                  <p className="text-xs text-zinc-400">Powered by Adaptive AI Sports Science Engine</p>
                </div>
              </div>
              <button
                onClick={() => setShowGenModal(false)}
                className="text-zinc-400 hover:text-white text-sm"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <div className="rounded-2xl bg-zinc-950 p-4 border border-zinc-800 space-y-2 text-xs">
                <p className="font-semibold text-zinc-300">Target Profile Parameters:</p>
                <div className="grid grid-cols-2 gap-2 text-zinc-400">
                  <div>Goal: <span className="text-white font-medium">{profile?.fitness_goal || 'General'}</span></div>
                  <div>Level: <span className="text-white font-medium">{profile?.fitness_level || 'Beginner'}</span></div>
                  <div>Hardware: <span className="text-white font-medium">{profile?.equipment || 'None'}</span></div>
                  <div>Duration: <span className="text-white font-medium">{profile?.workout_duration || '45m'}</span></div>
                </div>
                {profile?.exercise_restrictions && (
                  <div className="mt-2 text-amber-400 flex items-center gap-1.5 pt-2 border-t border-zinc-800/80">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                    <span>Restrictions honored: {profile.exercise_restrictions}</span>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  Optional Custom Instructions or Focus (e.g. emphasize upper chest, include extra mobility):
                </label>
                <textarea
                  value={customNotes}
                  onChange={(e) => setCustomNotes(e.target.value)}
                  placeholder="e.g., Emphasize core strength, keep rest intervals under 60 seconds, no jumping exercises."
                  rows={3}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950 p-3 text-xs text-white placeholder-zinc-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowGenModal(false)}
                  className="rounded-xl px-4 py-2 text-xs font-semibold text-zinc-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleGenerate}
                  disabled={generating}
                  className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-5 py-2.5 text-xs font-bold text-zinc-950 hover:from-emerald-400 hover:to-teal-400 transition-all disabled:opacity-50"
                >
                  {generating ? (
                    <>
                      <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-zinc-950 border-t-transparent" />
                      <span>Synthesizing Plan...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Build My Plan</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
