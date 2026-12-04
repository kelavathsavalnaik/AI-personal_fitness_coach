import React, { useEffect, useState } from 'react';
import {
  Flame,
  Dumbbell,
  Scale,
  Award,
  Sparkles,
  TrendingUp,
  Clock,
  CheckCircle2,
  Calendar,
  Droplets,
  Activity,
  ArrowRight,
  ShieldAlert,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  AreaChart,
  Area,
  CartesianGrid,
} from 'recharts';
import { api } from '../services/api';
import { DashboardData } from '../types';
import { TabId } from '../components/Sidebar';

interface DashboardPageProps {
  onNavigate: (tab: TabId) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate }) => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const res = await api.getDashboard();
      setData(res);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent" />
          <p className="text-sm font-medium text-zinc-400">Loading biometrics & telemetry...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-8">
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-red-400">
          <p className="font-semibold">{error || 'Unable to load dashboard'}</p>
          <button
            onClick={fetchDashboard}
            className="mt-4 rounded-xl bg-red-500/20 px-4 py-2 text-xs font-semibold hover:bg-red-500/30 text-white"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  const { metrics, weekly_activity, weight_progress, recent_logs, profile, user, active_plan } = data;

  return (
    <div className="space-y-8 p-4 md:p-8 max-w-7xl mx-auto">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-zinc-900 via-zinc-900 to-emerald-950/40 p-6 md:p-8 border border-zinc-800/80 shadow-2xl">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 text-xs font-semibold text-emerald-400">
              <Sparkles className="h-3.5 w-3.5" />
              <span>AI Coaching Active</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
              Welcome back, {user?.name || 'Athlete'}!
            </h2>
            <p className="text-sm text-zinc-400 max-w-xl">
              {profile ? (
                <>
                  Targeting <span className="text-emerald-400 font-semibold">{metrics.fitness_goal}</span> at{' '}
                  <span className="text-white font-medium">{metrics.fitness_level}</span> tier with{' '}
                  <span className="text-emerald-400 font-semibold">{profile.workout_frequency}</span>.
                </>
              ) : (
                'You have not completed your fitness profile yet. Please finish your biometrics setup.'
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => onNavigate('workout')}
              className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 px-5 py-3 text-sm font-bold text-zinc-950 shadow-lg shadow-emerald-500/20 hover:from-emerald-400 hover:to-teal-400 transition-all active:scale-95"
            >
              <Dumbbell className="h-4 w-4" />
              <span>{active_plan ? 'View Workout Plan' : 'Generate AI Workout'}</span>
            </button>
            <button
              onClick={() => onNavigate('chat')}
              className="flex items-center gap-2 rounded-2xl bg-zinc-800 hover:bg-zinc-700/80 px-5 py-3 text-sm font-bold text-white border border-zinc-700 transition-all"
            >
              <Sparkles className="h-4 w-4 text-emerald-400" />
              <span>Ask Coach</span>
            </button>
          </div>
        </div>

        {/* Decorative background glow */}
        <div className="absolute right-0 top-0 -translate-y-1/2 translate-x-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* Profile Incomplete Banner */}
      {!profile && (
        <div className="rounded-2xl bg-amber-500/10 border border-amber-500/30 p-5 flex items-center justify-between">
          <div className="flex items-center gap-3 text-amber-400">
            <ShieldAlert className="h-6 w-6 shrink-0" />
            <div>
              <p className="text-sm font-bold">Incomplete Fitness Profile</p>
              <p className="text-xs text-zinc-400">
                Setup your age, weight, height, and equipment so the AI and ML models can generate tailored recommendations.
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigate('profile')}
            className="rounded-xl bg-amber-500 text-zinc-950 font-bold text-xs px-4 py-2 hover:bg-amber-400"
          >
            Complete Profile
          </button>
        </div>
      )}

      {/* Key Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {/* Card 1: Current Weight & BMI */}
        <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-5 backdrop-blur-sm relative overflow-hidden group hover:border-emerald-500/40 transition-colors">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Weight & BMI</span>
            <div className="h-8 w-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
              <Scale className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-white">{metrics.current_weight}</span>
              <span className="text-xs font-semibold text-zinc-400">kg</span>
            </div>
            <div className="mt-2 flex items-center gap-2">
              <span className="text-xs font-semibold text-zinc-300">BMI {metrics.bmi}</span>
              <span className="rounded-md bg-zinc-800 px-2 py-0.5 text-[10px] font-semibold text-emerald-400">
                {metrics.bmi_category}
              </span>
            </div>
          </div>
        </div>

        {/* Card 2: Weekly Completion % */}
        <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-5 backdrop-blur-sm relative overflow-hidden group hover:border-emerald-500/40 transition-colors">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Weekly Routine</span>
            <div className="h-8 w-8 rounded-lg bg-teal-500/10 text-teal-400 flex items-center justify-center">
              <Activity className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-white">{metrics.weekly_workout_completion}%</span>
              <span className="text-xs font-semibold text-zinc-400">adherence</span>
            </div>
            <div className="mt-3 h-2 w-full rounded-full bg-zinc-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500"
                style={{ width: `${Math.min(metrics.weekly_workout_completion, 100)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Card 3: Total Completed Workouts */}
        <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-5 backdrop-blur-sm relative overflow-hidden group hover:border-emerald-500/40 transition-colors">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Workouts</span>
            <div className="h-8 w-8 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center">
              <Award className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-white">{metrics.total_workouts_completed}</span>
              <span className="text-xs font-semibold text-zinc-400">sessions logged</span>
            </div>
            <p className="mt-2 text-xs text-zinc-400">
              Verified in database
            </p>
          </div>
        </div>

        {/* Card 4: Daily Energy Budget */}
        <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-5 backdrop-blur-sm relative overflow-hidden group hover:border-emerald-500/40 transition-colors">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Daily Fuel Target</span>
            <div className="h-8 w-8 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center">
              <Flame className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-white">{metrics.daily_calories_target}</span>
              <span className="text-xs font-semibold text-zinc-400">kcal/day</span>
            </div>
            <div className="mt-2 flex items-center gap-1.5 text-xs text-zinc-400">
              <Droplets className="h-3.5 w-3.5 text-teal-400" />
              <span>{metrics.water_target_liters}L Hydration Goal</span>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Section: Weekly Activity Bar & Weight Progress Area */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Workout Minutes Chart */}
        <div className="rounded-3xl border border-zinc-800/80 bg-zinc-900/50 p-6 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Activity className="h-4 w-4 text-emerald-400" />
                Weekly Workout Minutes
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">Target vs actual minutes trained by day</p>
            </div>
            <span className="text-xs font-semibold rounded-lg bg-zinc-800 px-2.5 py-1 text-zinc-300">
              7-Day View
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weekly_activity} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                <XAxis dataKey="day" stroke="#71717a" fontSize={12} tickLine={false} />
                <YAxis stroke="#71717a" fontSize={12} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#18181b',
                    borderColor: '#27272a',
                    borderRadius: '12px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                  itemStyle={{ color: '#34d399' }}
                />
                <Bar dataKey="target_minutes" name="Target (mins)" fill="#27272a" radius={[4, 4, 0, 0]} />
                <Bar dataKey="actual_minutes" name="Actual (mins)" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Weight Progress Area Chart */}
        <div className="rounded-3xl border border-zinc-800/80 bg-zinc-900/50 p-6 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-teal-400" />
                Body Weight Trajectory
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">Historical trend from SQLite progress logs</p>
            </div>
            <button
              onClick={() => onNavigate('progress')}
              className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
            >
              <span>Log Entry</span>
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>

          <div className="h-64 w-full">
            {weight_progress.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={weight_progress}>
                  <defs>
                    <linearGradient id="weightGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#14b8a6" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                  <XAxis dataKey="date" stroke="#71717a" fontSize={11} tickLine={false} />
                  <YAxis domain={['dataMin - 2', 'dataMax + 2']} stroke="#71717a" fontSize={12} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#18181b',
                      borderColor: '#27272a',
                      borderRadius: '12px',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="weight"
                    name="Weight (kg)"
                    stroke="#14b8a6"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#weightGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-zinc-400">
                No weigh-in logs recorded yet. Click "Log Entry" to start.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Section: Active Protocol Snapshot & Recent Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Active Protocol Snapshot */}
        <div className="lg:col-span-2 rounded-3xl border border-zinc-800/80 bg-zinc-900/50 p-6 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Dumbbell className="h-4 w-4 text-emerald-400" />
                Active Training Routine
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                {active_plan ? active_plan.plan_name : 'No active training plan set'}
              </p>
            </div>
            <button
              onClick={() => onNavigate('workout')}
              className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
            >
              <span>Manage Routine</span>
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>

          {active_plan && Array.isArray(active_plan.schedule) ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 mt-4">
              {active_plan.schedule.slice(0, 6).map((day: any, idx: number) => (
                <div
                  key={idx}
                  className={`rounded-2xl p-4 border transition-all ${
                    day.completed
                      ? 'bg-emerald-950/20 border-emerald-500/30'
                      : day.is_rest
                      ? 'bg-zinc-950/60 border-zinc-800/60 opacity-70'
                      : 'bg-zinc-800/40 border-zinc-800 hover:border-zinc-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                      {day.day}
                    </span>
                    {day.completed ? (
                      <span className="flex items-center gap-1 text-[10px] font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                        <CheckCircle2 className="h-3 w-3" /> Done
                      </span>
                    ) : day.is_rest ? (
                      <span className="text-[10px] font-semibold text-zinc-400 bg-zinc-800 px-2 py-0.5 rounded-full">
                        Rest
                      </span>
                    ) : (
                      <span className="text-[10px] font-semibold text-teal-400 bg-teal-500/10 px-2 py-0.5 rounded-full">
                        {day.estimated_minutes}m
                      </span>
                    )}
                  </div>
                  <p className="font-semibold text-sm text-white mt-2 truncate">{day.title}</p>
                  <p className="text-xs text-zinc-400 mt-1 truncate">{day.focus}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-zinc-800 p-8 text-center">
              <Dumbbell className="h-8 w-8 text-zinc-400 mx-auto mb-2" />
              <p className="text-sm font-semibold text-zinc-300">No workout plan generated yet</p>
              <p className="text-xs text-zinc-400 mt-1">Let our AI Engine build your personalized weekly protocol</p>
              <button
                onClick={() => onNavigate('workout')}
                className="mt-4 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-zinc-950 hover:bg-emerald-400"
              >
                Generate With AI
              </button>
            </div>
          )}
        </div>

        {/* Recent Workout Logs */}
        <div className="rounded-3xl border border-zinc-800/80 bg-zinc-900/50 p-6 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Clock className="h-4 w-4 text-purple-400" />
              Recent Logs
            </h3>
            <button
              onClick={() => onNavigate('progress')}
              className="text-xs font-semibold text-zinc-400 hover:text-white"
            >
              View all
            </button>
          </div>

          <div className="space-y-3">
            {recent_logs && recent_logs.length > 0 ? (
              recent_logs.map((log: any) => (
                <div
                  key={log.id}
                  className="rounded-2xl bg-zinc-950/60 border border-zinc-800/70 p-3.5 flex items-center justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-white truncate">{log.exercise_name}</p>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      {log.sets} sets × {log.repetitions} reps • {log.workout_date}
                    </p>
                  </div>
                  <span className="rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-400">
                    {log.completion_status}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-xs text-zinc-400 text-center py-8">
                No exercise logs completed yet. Complete a routine to record your progress.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
