import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Sidebar, TabId } from './components/Sidebar';
import { Header } from './components/Header';
import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { ChatPage } from './pages/ChatPage';
import { WorkoutPage } from './pages/WorkoutPage';
import { NutritionPage } from './pages/NutritionPage';
import { ProgressPage } from './pages/ProgressPage';
import { ProfilePage } from './pages/ProfilePage';
import { SettingsPage } from './pages/SettingsPage';

function AppContent() {
  const { user, isLoading, login } = useAuth();
  const [activeTab, setActiveTab] = useState<TabId>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [viewState, setViewState] = useState<'website' | 'auth' | 'app'>('website');

  // Check URL parameters for direct navigation
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get('tab') as TabId;
    if (tabParam && ['dashboard', 'chat', 'workout', 'nutrition', 'progress', 'profile', 'settings'].includes(tabParam)) {
      setActiveTab(tabParam);
      setViewState('app');
    }
  }, []);

  // When user is authenticated, default to app view
  useEffect(() => {
    if (user) {
      setViewState('app');
    }
  }, [user]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-950">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent" />
          <p className="text-sm font-semibold tracking-wider uppercase text-zinc-400">
            Initializing AI Coach Website...
          </p>
        </div>
      </div>
    );
  }

  // Handle 1-click Demo Launch directly from the landing page
  const handleLaunchDemo = async () => {
    try {
      await login('alex@fitnessai.test', 'CoachPass123!');
      setActiveTab('dashboard');
      setViewState('app');
    } catch {
      setViewState('auth');
    }
  };

  // State 1: Public Website Landing Page (when unauthenticated or explicitly requested)
  if (!user && viewState === 'website') {
    return (
      <LandingPage
        onOpenAuth={() => setViewState('auth')}
        onTryDemo={handleLaunchDemo}
      />
    );
  }

  // State 2: Auth Screen (Sign in / Register) with "Back to Website"
  if (!user && viewState === 'auth') {
    return (
      <div className="relative">
        <button
          onClick={() => setViewState('website')}
          className="fixed top-6 left-6 z-50 rounded-xl bg-zinc-900 border border-zinc-800 px-4 py-2 text-xs font-semibold text-zinc-300 hover:text-white hover:bg-zinc-800 transition-colors shadow-lg"
        >
          &larr; Back to Website
        </button>
        <AuthPage />
      </div>
    );
  }

  // State 3: Member Portal & Dashboard
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex">
      {/* Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Main Layout Area */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen overflow-x-hidden">
        <Header
          activeTab={activeTab}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onQuickWorkoutClick={() => setActiveTab('workout')}
        />

        <main className="flex-1 overflow-y-auto">
          {activeTab === 'dashboard' && <DashboardPage onNavigate={setActiveTab} />}
          {activeTab === 'chat' && <ChatPage />}
          {activeTab === 'workout' && <WorkoutPage />}
          {activeTab === 'nutrition' && <NutritionPage />}
          {activeTab === 'progress' && <ProgressPage />}
          {activeTab === 'profile' && <ProfilePage />}
          {activeTab === 'settings' && <SettingsPage />}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
