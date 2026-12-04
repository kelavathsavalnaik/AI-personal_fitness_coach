import React, { useState, useEffect } from 'react';
import {
  Settings,
  Lock,
  Bell,
  Trash2,
  CheckCircle2,
  AlertCircle,
  ShieldAlert,
  Moon,
  Sun,
  KeyRound,
  LogOut,
  Save,
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { UserSettings } from '../types';

export const SettingsPage: React.FC = () => {
  const { user, logout } = useAuth();
  const [settings, setSettings] = useState<UserSettings>({
    user_id: user?.id || 1,
    theme: 'dark',
    email_notifications: true,
    workout_reminders: true,
    weekly_summary: true,
  });

  // Password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwdMsg, setPwdMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [pwdLoading, setPwdLoading] = useState(false);

  // Settings save state
  const [saveMsg, setSaveMsg] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState(false);

  useEffect(() => {
    api.getSettings().then((res) => {
      if (res.settings) {
        setSettings({
          ...res.settings,
          email_notifications: Boolean(res.settings.email_notifications),
          workout_reminders: Boolean(res.settings.workout_reminders),
          weekly_summary: Boolean(res.settings.weekly_summary),
        });
      }
    }).catch(console.warn);
  }, []);

  const handleToggle = async (key: keyof UserSettings) => {
    const nextVal = !settings[key];
    const updated = { ...settings, [key]: nextVal };
    setSettings(updated);

    try {
      await api.updateSettings({ [key]: nextVal });
      setSaveMsg('Preferences saved automatically.');
      setTimeout(() => setSaveMsg(null), 3000);
    } catch (err: any) {
      console.warn('Failed to update settings:', err);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdMsg(null);

    if (newPassword.length < 8) {
      setPwdMsg({ type: 'error', text: 'New password must be at least 8 characters long.' });
      return;
    }

    if (newPassword !== confirmPassword) {
      setPwdMsg({ type: 'error', text: 'New passwords do not match.' });
      return;
    }

    setPwdLoading(true);
    try {
      await api.updatePassword({ currentPassword, newPassword });
      setPwdMsg({ type: 'success', text: 'Password successfully updated in SQLite database!' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      setPwdMsg({ type: 'error', text: err.message || 'Failed to update password.' });
    } finally {
      setPwdLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    try {
      await api.deleteAccount();
      alert('Your account and all associated fitness records have been permanently deleted.');
      await logout();
    } catch (err: any) {
      alert('Failed to delete account: ' + err.message);
    }
  };

  return (
    <div className="space-y-8 p-4 md:p-8 max-w-4xl mx-auto">
      <div>
        <span className="rounded-full bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 text-xs font-bold text-emerald-400">
          Account Administration
        </span>
        <h2 className="text-2xl md:text-3xl font-extrabold text-white mt-1">
          Settings & Security
        </h2>
        <p className="text-xs text-zinc-400 mt-0.5">
          Manage system preferences, credential security, and notifications.
        </p>
      </div>

      {saveMsg && (
        <div className="flex items-center gap-2 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 p-3 text-xs font-medium text-emerald-400">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{saveMsg}</span>
        </div>
      )}

      {/* Account Info */}
      <div className="rounded-3xl border border-zinc-800/80 bg-zinc-900/60 p-6 backdrop-blur-sm space-y-4">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <Settings className="h-4 w-4 text-emerald-400" />
          Account Profile
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800">
            <span className="text-zinc-400 block mb-1">Registered Name</span>
            <span className="text-white font-bold text-sm">{user?.name}</span>
          </div>
          <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800">
            <span className="text-zinc-400 block mb-1">Email Identifier</span>
            <span className="text-white font-bold text-sm">{user?.email}</span>
          </div>
        </div>
      </div>

      {/* Preferences & Notifications */}
      <div className="rounded-3xl border border-zinc-800/80 bg-zinc-900/60 p-6 backdrop-blur-sm space-y-4">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <Bell className="h-4 w-4 text-teal-400" />
          System Preferences & Notifications
        </h3>

        <div className="space-y-3">
          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-zinc-950/70 border border-zinc-800/80">
            <div>
              <p className="text-xs font-bold text-white">Daily Workout Reminders</p>
              <p className="text-[11px] text-zinc-400">Receive schedule nudges for prescribed training sessions</p>
            </div>
            <button
              onClick={() => handleToggle('workout_reminders')}
              className={`h-6 w-11 rounded-full p-1 transition-colors ${
                settings.workout_reminders ? 'bg-emerald-500' : 'bg-zinc-800'
              }`}
            >
              <div
                className={`h-4 w-4 rounded-full bg-zinc-950 transition-transform ${
                  settings.workout_reminders ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-zinc-950/70 border border-zinc-800/80">
            <div>
              <p className="text-xs font-bold text-white">Weekly Performance Summary</p>
              <p className="text-[11px] text-zinc-400">Receive weekly compilation of weight progression and consistency</p>
            </div>
            <button
              onClick={() => handleToggle('weekly_summary')}
              className={`h-6 w-11 rounded-full p-1 transition-colors ${
                settings.weekly_summary ? 'bg-emerald-500' : 'bg-zinc-800'
              }`}
            >
              <div
                className={`h-4 w-4 rounded-full bg-zinc-950 transition-transform ${
                  settings.weekly_summary ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-zinc-950/70 border border-zinc-800/80">
            <div>
              <p className="text-xs font-bold text-white">Dark Theme Interface</p>
              <p className="text-[11px] text-zinc-400">High-contrast athletic dark aesthetic (Recommended)</p>
            </div>
            <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-xl">
              Default Dark
            </span>
          </div>
        </div>
      </div>

      {/* Change Password */}
      <div className="rounded-3xl border border-zinc-800/80 bg-zinc-900/60 p-6 backdrop-blur-sm space-y-4">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <KeyRound className="h-4 w-4 text-purple-400" />
          Update Security Password
        </h3>

        {pwdMsg && (
          <div
            className={`flex items-center gap-2.5 rounded-xl p-3.5 text-xs font-medium ${
              pwdMsg.type === 'success'
                ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400'
                : 'bg-red-500/10 border border-red-500/30 text-red-400'
            }`}
          >
            {pwdMsg.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{pwdMsg.text}</span>
          </div>
        )}

        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1">
                Current Password *
              </label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 p-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1">
                New Password *
              </label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 p-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1">
                Confirm New Password *
              </label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 p-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={pwdLoading}
            className="rounded-xl bg-zinc-800 hover:bg-zinc-700 px-5 py-2.5 text-xs font-bold text-white transition-colors disabled:opacity-50"
          >
            {pwdLoading ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>

      {/* Danger Zone: Delete Account */}
      <div className="rounded-3xl border border-red-500/30 bg-red-950/10 p-6 space-y-3">
        <div className="flex items-center gap-2 text-red-400">
          <ShieldAlert className="h-5 w-5" />
          <h3 className="text-base font-bold">Danger Zone</h3>
        </div>
        <p className="text-xs text-zinc-400">
          Permanently delete your account, workout history, nutrition plans, and progress logs from the SQLite database. This action is irreversible.
        </p>

        {!deleteConfirm ? (
          <button
            onClick={() => setDeleteConfirm(true)}
            className="rounded-xl bg-red-500/20 hover:bg-red-500/30 border border-red-500/40 text-red-300 px-4 py-2 text-xs font-bold transition-colors"
          >
            Delete Account
          </button>
        ) : (
          <div className="flex items-center gap-3 pt-2">
            <span className="text-xs text-red-300 font-semibold">Are you absolutely sure?</span>
            <button
              onClick={handleDeleteAccount}
              className="rounded-xl bg-red-600 hover:bg-red-500 text-white px-4 py-2 text-xs font-bold transition-colors"
            >
              Yes, Delete Permanently
            </button>
            <button
              onClick={() => setDeleteConfirm(false)}
              className="rounded-xl bg-zinc-800 text-zinc-300 px-3 py-2 text-xs font-semibold hover:bg-zinc-700"
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
