import React from 'react';
import {
  LayoutDashboard,
  MessageSquare,
  Dumbbell,
  Utensils,
  TrendingUp,
  UserCheck,
  Settings,
  LogOut,
  Sparkles,
  Zap,
  Activity,
  ChevronRight,
  ShieldAlert,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export type TabId =
  | 'dashboard'
  | 'chat'
  | 'workout'
  | 'nutrition'
  | 'progress'
  | 'profile'
  | 'settings';

interface SidebarProps {
  activeTab: TabId;
  setActiveTab: (tab: TabId) => void;
  isOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  isOpen,
  onCloseMobile,
}) => {
  const { user, profile, logout } = useAuth();

  const navItems = [
    { id: 'dashboard' as TabId, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'chat' as TabId, label: 'AI Fitness Chat', icon: MessageSquare, badge: 'AI Live' },
    { id: 'workout' as TabId, label: 'Workout Plan', icon: Dumbbell },
    { id: 'nutrition' as TabId, label: 'Nutrition Plan', icon: Utensils },
    { id: 'progress' as TabId, label: 'Progress Tracking', icon: TrendingUp },
    { id: 'profile' as TabId, label: 'Fitness Profile', icon: UserCheck },
    { id: 'settings' as TabId, label: 'Settings', icon: Settings },
  ];

  const handleSelect = (id: TabId) => {
    setActiveTab(id);
    onCloseMobile();
  };

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 flex w-72 flex-col bg-zinc-900/95 border-r border-zinc-800/80 backdrop-blur-xl transition-transform duration-300 ease-out lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="flex h-20 items-center justify-between px-6 border-b border-zinc-800/80">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-zinc-950 shadow-lg shadow-emerald-500/20 font-bold">
              <Zap className="h-6 w-6 fill-current" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-base tracking-tight text-white">
                  FITNESS<span className="text-emerald-400">AI</span>
                </span>
                <span className="rounded-full bg-emerald-500/10 border border-emerald-500/30 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-400 uppercase tracking-wider">
                  Pro
                </span>
              </div>
              <p className="text-xs text-zinc-400 font-medium">Personal AI Coach</p>
            </div>
          </div>
        </div>

        {/* Profile completion warning pill if incomplete */}
        {!profile && (
          <div className="mx-4 mt-4 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20">
            <div className="flex items-start gap-2 text-amber-400">
              <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold">Profile Setup Needed</p>
                <p className="text-[11px] text-zinc-400 mt-0.5">
                  Complete your profile to unlock personalized AI plans.
                </p>
                <button
                  onClick={() => handleSelect('profile')}
                  className="mt-2 text-xs font-medium text-amber-300 underline underline-offset-2 hover:text-white"
                >
                  Setup now &rarr;
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Navigation list */}
        <nav className="flex-1 space-y-1.5 overflow-y-auto px-4 py-5">
          <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
            Menu
          </p>

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => handleSelect(item.id)}
                className={`group flex w-full items-center justify-between rounded-xl px-3.5 py-3 text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 shadow-sm'
                    : 'text-zinc-400 hover:bg-zinc-800/60 hover:text-zinc-200'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={`h-5 w-5 transition-transform group-hover:scale-110 ${
                      isActive ? 'text-emerald-400' : 'text-zinc-400 group-hover:text-zinc-300'
                    }`}
                  />
                  <span>{item.label}</span>
                </div>

                {item.badge ? (
                  <span className="flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                    <Sparkles className="h-2.5 w-2.5" />
                    {item.badge}
                  </span>
                ) : (
                  isActive && <ChevronRight className="h-4 w-4 text-emerald-400/80" />
                )}
              </button>
            );
          })}
        </nav>

        {/* User Card & Logout Footer */}
        <div className="p-4 border-t border-zinc-800/80 bg-zinc-950/40">
          <div className="mb-3 flex items-center gap-3 px-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-emerald-600 to-teal-800 text-sm font-bold text-white shadow-inner">
              {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">{user?.name || 'Athlete'}</p>
              <p className="truncate text-xs text-zinc-400">{profile?.fitness_goal || user?.email || 'Fitness Plan'}</p>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => {
                localStorage.removeItem('fitness_token');
                window.location.href = '/';
              }}
              className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-zinc-800/80 hover:bg-zinc-800 py-2 text-xs font-semibold text-zinc-300 transition-colors"
              title="Visit public website"
            >
              <span>Public Website</span>
            </button>
            <button
              onClick={logout}
              className="flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-zinc-400 hover:bg-red-500/10 hover:text-red-400 transition-colors"
              title="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
