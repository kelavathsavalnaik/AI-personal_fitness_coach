import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  Scale,
  Calendar,
  Clock,
  Plus,
  Trash2,
  Edit2,
  CheckCircle2,
  Activity,
  Award,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
} from 'recharts';
import { api } from '../services/api';
import { ProgressLog } from '../types';
import { useAuth } from '../context/AuthContext';

export const ProgressPage: React.FC = () => {
  const { profile, refreshUser } = useAuth();
  const [logs, setLogs] = useState<ProgressLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingLog, setEditingLog] = useState<ProgressLog | null>(null);

  // Form states
  const [weight, setWeight] = useState('');
  const [activity, setActivity] = useState('');
  const [duration, setDuration] = useState('45');
  const [notes, setNotes] = useState('');
  const [recordedAt, setRecordedAt] = useState(new Date().toISOString().split('T')[0]);
  const [submitting, setSubmitting] = useState(false);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const res = await api.getProgress();
      setLogs(res.logs || []);
    } catch (err) {
      console.error('Failed to load progress logs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const handleOpenAdd = () => {
    setEditingLog(null);
    setWeight(profile ? String(profile.weight) : '70');
    setActivity('Resistance & Core Session');
    setDuration('45');
    setNotes('');
    setRecordedAt(new Date().toISOString().split('T')[0]);
    setShowModal(true);
  };

  const handleOpenEdit = (log: ProgressLog) => {
    setEditingLog(log);
    setWeight(String(log.weight));
    setActivity(log.activity);
    setDuration(String(log.workout_duration));
    setNotes(log.notes || '');
    setRecordedAt(log.recorded_at);
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this log entry?')) return;
    try {
      await api.deleteProgress(id);
      await fetchLogs();
      await refreshUser();
    } catch (err: any) {
      alert('Failed to delete log: ' + err.message);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!weight || !activity) {
      alert('Weight and activity are required.');
      return;
    }

    setSubmitting(true);
    try {
      if (editingLog) {
        await api.updateProgress(editingLog.id, {
          weight: Number(weight),
          activity,
          workout_duration: Number(duration),
          notes,
          recorded_at: recordedAt,
        });
      } else {
        await api.addProgress({
          weight: Number(weight),
          activity,
          workout_duration: Number(duration),
          notes,
          recorded_at: recordedAt,
        });
      }
      setShowModal(false);
      await fetchLogs();
      await refreshUser();
    } catch (err: any) {
      alert('Failed to save log: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Sort logs chronologically for charts
  const chronologicalLogs = [...logs].sort((a, b) => new Date(a.recorded_at).getTime() - new Date(b.recorded_at).getTime());

  const chartData = chronologicalLogs.map((l) => ({
    date: l.recorded_at,
    weight: l.weight,
    duration: l.workout_duration,
    activity: l.activity,
  }));

  const initialWeight = chronologicalLogs.length > 0 ? chronologicalLogs[0].weight : profile?.weight || 75;
  const latestWeight = chronologicalLogs.length > 0 ? chronologicalLogs[chronologicalLogs.length - 1].weight : profile?.weight || 75;
  const weightDelta = Math.round((latestWeight - initialWeight) * 10) / 10;
  const totalDurationMinutes = logs.reduce((sum, l) => sum + (l.workout_duration || 0), 0);

  return (
    <div className="space-y-8 p-4 md:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="rounded-full bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 text-xs font-bold text-emerald-400">
            Biometric Telemetry
          </span>
          <h2 className="text-2xl md:text-3xl font-extrabold text-white mt-1">
            Fitness Progress & Workout Log
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Historical weight tracking, workout performance notes, and session duration analytics.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-2.5 text-xs font-bold text-zinc-950 shadow-lg shadow-emerald-500/20 hover:from-emerald-400 hover:to-teal-400 transition-all active:scale-95"
        >
          <Plus className="h-4 w-4" />
          <span>Record New Progress</span>
        </button>
      </div>

      {/* Top 3 Metric Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6">
        <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-5 backdrop-blur-sm">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Net Weight Shift</span>
            <Scale className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-3">
            <div className="flex items-baseline gap-2">
              <span className={`text-3xl font-extrabold ${weightDelta <= 0 ? 'text-emerald-400' : 'text-amber-400'}`}>
                {weightDelta > 0 ? `+${weightDelta}` : weightDelta}
              </span>
              <span className="text-xs font-semibold text-zinc-400">kg total</span>
            </div>
            <p className="mt-2 text-xs text-zinc-400">
              Start: {initialWeight}kg &rarr; Now: {latestWeight}kg
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-5 backdrop-blur-sm">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Logged Entries</span>
            <Activity className="h-4 w-4 text-teal-400" />
          </div>
          <div className="mt-3">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-white">{logs.length}</span>
              <span className="text-xs font-semibold text-zinc-400">checkpoints</span>
            </div>
            <p className="mt-2 text-xs text-zinc-400">Consistent tracking builds habit</p>
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-5 backdrop-blur-sm">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Training Time</span>
            <Clock className="h-4 w-4 text-purple-400" />
          </div>
          <div className="mt-3">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-white">{totalDurationMinutes}</span>
              <span className="text-xs font-semibold text-zinc-400">minutes recorded</span>
            </div>
            <p className="mt-2 text-xs text-zinc-400">~{Math.round(totalDurationMinutes / 60)} hours invested</p>
          </div>
        </div>
      </div>

      {/* Visual Analytics Charts: Weight Over Time & Duration */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weight Progress Chart */}
        <div className="rounded-3xl border border-zinc-800/80 bg-zinc-900/50 p-6 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-emerald-400" />
                Weight History Progression
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">Recorded checkpoints in SQLite</p>
            </div>
          </div>

          <div className="h-64 w-full">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorWeight" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                  <XAxis dataKey="date" stroke="#71717a" fontSize={11} tickLine={false} />
                  <YAxis domain={['dataMin - 1', 'dataMax + 1']} stroke="#71717a" fontSize={11} tickLine={false} />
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
                    stroke="#10b981"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#colorWeight)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-zinc-400">
                No logs recorded yet.
              </div>
            )}
          </div>
        </div>

        {/* Training Duration Per Session */}
        <div className="rounded-3xl border border-zinc-800/80 bg-zinc-900/50 p-6 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Clock className="h-4 w-4 text-teal-400" />
                Session Duration Consistency
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">Minutes trained per entry</p>
            </div>
          </div>

          <div className="h-64 w-full">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                  <XAxis dataKey="date" stroke="#71717a" fontSize={11} tickLine={false} />
                  <YAxis stroke="#71717a" fontSize={11} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#18181b',
                      borderColor: '#27272a',
                      borderRadius: '12px',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="duration" name="Minutes" fill="#14b8a6" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-zinc-400">
                No logs recorded yet.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* History Table with Edit & Delete */}
      <div className="rounded-3xl border border-zinc-800/80 bg-zinc-900/50 p-6 backdrop-blur-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Activity className="h-4 w-4 text-emerald-400" />
            Detailed Historical Records
          </h3>
          <span className="text-xs text-zinc-400">{logs.length} Total Logs</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-zinc-800 text-zinc-400 uppercase font-semibold">
                <th className="py-3 px-3">Date</th>
                <th className="py-3 px-3">Weight (kg)</th>
                <th className="py-3 px-3">Activity / Focus</th>
                <th className="py-3 px-3">Duration</th>
                <th className="py-3 px-3">Notes & Observations</th>
                <th className="py-3 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-zinc-800/30 transition-colors">
                  <td className="py-3.5 px-3 font-semibold text-white whitespace-nowrap">
                    {log.recorded_at}
                  </td>
                  <td className="py-3.5 px-3 font-bold text-emerald-400">
                    {log.weight} kg
                  </td>
                  <td className="py-3.5 px-3 text-zinc-200">
                    {log.activity}
                  </td>
                  <td className="py-3.5 px-3 text-zinc-300">
                    {log.workout_duration} mins
                  </td>
                  <td className="py-3.5 px-3 text-zinc-400 max-w-xs truncate">
                    {log.notes || '—'}
                  </td>
                  <td className="py-3.5 px-3 text-right whitespace-nowrap space-x-2">
                    <button
                      onClick={() => handleOpenEdit(log)}
                      className="p-1.5 rounded-lg bg-zinc-800 text-zinc-300 hover:text-white hover:bg-zinc-700"
                      title="Edit entry"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(log.id)}
                      className="p-1.5 rounded-lg bg-zinc-800 text-red-400 hover:bg-red-500/20"
                      title="Delete entry"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-md rounded-3xl border border-zinc-800 bg-zinc-900 p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-white">
                {editingLog ? 'Edit Progress Entry' : 'Record New Progress'}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-zinc-400 hover:text-white text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">
                    Weight (kg) *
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
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">
                    Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={recordedAt}
                    onChange={(e) => setRecordedAt(e.target.value)}
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-950 p-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">
                    Activity Focus *
                  </label>
                  <input
                    type="text"
                    required
                    value={activity}
                    onChange={(e) => setActivity(e.target.value)}
                    placeholder="e.g. Upper Chest & Arms"
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-950 p-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">
                    Duration (mins)
                  </label>
                  <input
                    type="number"
                    min="5"
                    max="240"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-950 p-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">
                  Session Notes (Optional)
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Lifted heavier dumbbells on press, feeling energetic."
                  rows={3}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950 p-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-xl px-4 py-2 text-xs font-semibold text-zinc-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-xl bg-emerald-500 px-5 py-2 text-xs font-bold text-zinc-950 hover:bg-emerald-400 disabled:opacity-50"
                >
                  {submitting ? 'Saving...' : editingLog ? 'Update Entry' : 'Save Progress'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
