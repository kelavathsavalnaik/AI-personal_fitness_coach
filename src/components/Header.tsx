import React from 'react';
import { Menu, Sparkles, Flame, Calendar, Dumbbell } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { TabId } from './Sidebar';

interface HeaderProps {
  activeTab: TabId;
  onOpenMobileMenu: () => void;
  onQuickWorkoutClick?: () => void;
}

const TAB_TITLES: Record<TabId, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Command Center',
    subtitle: 'Daily telemetry, workload trends, and biometric goals',
  },
  chat: {
    title: 'AI Fitness Coach',
    subtitle: 'Evidence-based coaching powered by Advanced AI Neural Intelligence',
  },
  workout: {
    title: 'Workout Protocols',
    subtitle: 'AI-tailored training routines & ML exercise recommendations',
  },
  nutrition: {
    title: 'Nutrition & Metabolic Fuel',
    subtitle: 'Calorie budgeting, macronutrient splits, and curated meals',
  },
  progress: {
    title: 'Progress Analytics',
    subtitle: 'Historical weigh-ins, session logs, and volume trends',
  },
  profile: {
    title: 'Athlete Fitness Profile',
    subtitle: 'Biometrics, experience tier, constraints, and equipment inventory',
  },
  settings: {
    title: 'Account Settings',
    subtitle: 'Security, notification preferences, and system parameters',
  },
};

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onOpenMobileMenu,
  onQuickWorkoutClick,
}) => {
  const { user, profile } = useAuth();
  const info = TAB_TITLES[activeTab] || { title: 'Dashboard', subtitle: '' };

  const todayStr = new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(new Date());

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-zinc-800/80 bg-zinc-950/80 px-4 md:px-8 backdrop-blur-md">
      <div className="flex items-center gap-4">
        <button
          onClick={onOpenMobileMenu}
          className="rounded-xl p-2 text-zinc-400 hover:bg-zinc-800 hover:text-white lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-6 w-6" />
        </button>

        <div>
          <h1 className="text-xl md:text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            {info.title}
            {activeTab === 'chat' && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 text-xs font-semibold text-emerald-400">
                <Sparkles className="h-3 w-3" /> AI Live
              </span>
            )}
          </h1>
          <p className="hidden sm:block text-xs text-zinc-400 font-medium">
            {info.subtitle}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Date chip */}
        <div className="hidden md:flex items-center gap-2 rounded-xl bg-zinc-900 border border-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-300">
          <Calendar className="h-3.5 w-3.5 text-zinc-400" />
          <span>{todayStr}</span>
        </div>

        {/* Goal Badge */}
        {profile?.fitness_goal && (
          <div className="flex items-center gap-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 px-3 py-1.5 text-xs font-semibold text-emerald-400">
            <Flame className="h-3.5 w-3.5 fill-current" />
            <span className="hidden sm:inline">Goal:</span>
            <span>{profile.fitness_goal}</span>
          </div>
        )}

        {/* Quick action button */}
        {onQuickWorkoutClick && (
          <button
            onClick={onQuickWorkoutClick}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-3.5 py-1.5 text-xs font-bold text-zinc-950 shadow-md shadow-emerald-500/20 hover:from-emerald-400 hover:to-teal-400 active:scale-95 transition-all"
          >
            <Dumbbell className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">New Workout</span>
          </button>
        )}
      </div>
    </header>
  );
};
