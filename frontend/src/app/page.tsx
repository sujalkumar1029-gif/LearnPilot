"use client";

import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import LandingPage from '../components/LandingPage';
import StudentAuthModal from '../components/StudentAuthModal';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import DashboardView from '../components/views/DashboardView';
import OnboardingView from '../components/views/OnboardingView';
import SkillTwinView from '../components/views/SkillTwinView';
import SkillGraphView from '../components/views/SkillGraphView';
import AssessmentView from '../components/views/AssessmentView';
import RoadmapView from '../components/views/RoadmapView';
import SimulatorView from '../components/views/SimulatorView';
import RecommendationsView from '../components/views/RecommendationsView';
import AITutorView from '../components/views/AITutorView';
import CareerReadinessView from '../components/views/CareerReadinessView';
import ScanLearnView from '../components/views/ScanLearnView';
import PracticeView from '../components/views/PracticeView';
import MistakeNotebookView from '../components/views/MistakeNotebookView';
import GamesView from '../components/views/GamesView';
import ChallengesView from '../components/views/ChallengesView';
import LeaderboardView from '../components/views/LeaderboardView';
import AnalyticsView from '../components/views/AnalyticsView';

import ProfileView from '../components/views/ProfileView';
import CareerGPSView from '../components/views/CareerGPSView';
import SettingsView from '../components/views/SettingsView';
import DailyMissionHubView from '../components/views/DailyMissionHubView';

export default function Home() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isOnboardingFlow, setIsOnboardingFlow] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const tabTitles: Record<string, string> = {
    'dashboard': 'GPS Cockpit Dashboard',
    'learn': 'Interactive Learning Engine',
    'practice': 'Adaptive Practice Engine',
    'ai-tutor': 'AI Tutor & 7 Learning Modes',
    'scan-learn': 'Scan & Learn OCR Analyzer',
    'ai-interview': 'AI Mock Interview Simulator',
    'games': 'Educational Games Arena',
    'challenges': 'Daily Mission Hub',
    'leaderboard': 'Global XP Leaderboard',
    'analytics': 'Learning Progress & Analytics',
    'planner': 'AI Study Planner & Simulator',
    'career': 'Career GPS Navigation System',
    'mistakes': 'AI Mistake Notebook',
    'resources': 'Explainable AI Recommendations',
    'profile': 'My Profile',
    'academic-profile': 'Academic Profile',
    'settings': 'Account Settings',
    'settings-ai': 'AI Learning Preferences',
    'settings-security': 'Security & Passwords',
    'onboarding': 'AI Cockpit Setup',
    'skill-graph': 'Skill Dependency Graph',
    'assessment': 'Diagnostic Assessment'
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-primaryAccent via-secondaryAccent to-aiCyan animate-spin" style={{ animationDuration: '2s' }} />
        <span className="text-xs font-mono text-textMuted tracking-wider uppercase">INITIALIZING LEARNPILOT 4.0...</span>
      </div>
    );
  }

  // Unauthenticated user flow: Landing Page / Onboarding Wizard / Sign In
  if (!isAuthenticated || !user) {
    if (isOnboardingFlow) {
      return (
        <div className="min-h-screen bg-background text-slate-100 selection:bg-blue-500 selection:text-white">
          <OnboardingView
            onCompleteOnboarding={() => {
              setIsOnboardingFlow(false);
              setActiveTab('dashboard');
            }}
            onNavigate={(tab) => {
              setIsOnboardingFlow(false);
              setActiveTab(tab);
            }}
          />
        </div>
      );
    }

    return (
      <>
        <LandingPage
          onGetStarted={() => setIsOnboardingFlow(true)}
          onSignIn={() => setIsAuthModalOpen(true)}
        />
        <StudentAuthModal
          isOpen={isAuthModalOpen}
          onClose={() => setIsAuthModalOpen(false)}
        />
      </>
    );
  }

  // Authenticated user with incomplete onboarding
  if (!user.onboarding_completed) {
    return (
      <div className="min-h-screen bg-background text-slate-100 selection:bg-blue-500 selection:text-white">
        <OnboardingView
          onCompleteOnboarding={() => {
            setActiveTab('dashboard');
          }}
          onNavigate={(tab) => {
            setActiveTab(tab);
          }}
        />
      </div>
    );
  }

  const renderActiveView = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardView onNavigate={setActiveTab} />;
      case 'learn':
        return <RoadmapView onNavigate={setActiveTab} />;
      case 'practice':
        return <PracticeView />;
      case 'ai-tutor':
        return <AITutorView />;
      case 'scan-learn':
        return <ScanLearnView />;
      case 'ai-interview':
        return <CareerReadinessView onNavigate={setActiveTab} />;
      case 'games':
        return <GamesView />;
      case 'challenges':
        return <DailyMissionHubView onNavigate={setActiveTab} />;
      case 'leaderboard':
        return <LeaderboardView />;
      case 'analytics':
        return <AnalyticsView />;
      case 'planner':
        return <SimulatorView />;
      case 'career':
        return <CareerGPSView onNavigate={setActiveTab} />;
      case 'mistakes':
        return <MistakeNotebookView />;
      case 'resources':
        return <RecommendationsView />;
      case 'profile':
        return <ProfileView initialTab="overview" />;
      case 'academic-profile':
        return <ProfileView initialTab="academic" />;
      case 'settings':
        return <SettingsView initialTab="appearance" />;
      case 'settings-ai':
        return <SettingsView initialTab="ai" />;
      case 'settings-security':
        return <SettingsView initialTab="security" />;
      case 'onboarding':
        return <OnboardingView onNavigate={setActiveTab} />;
      case 'skill-graph':
        return <SkillGraphView />;
      case 'assessment':
        return <AssessmentView onNavigate={setActiveTab} />;
      default:
        return <DashboardView onNavigate={setActiveTab} />;
    }
  };

  return (
    <div className="flex min-h-screen bg-background text-slate-100 antialiased selection:bg-blue-500 selection:text-white">
      {/* Sidebar Navigation */}
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <Header activeTabTitle={tabTitles[activeTab] || 'GPS Cockpit'} onNavigate={setActiveTab} />
        
        <main className="flex-1 overflow-y-auto">
          {renderActiveView()}
        </main>
      </div>
    </div>
  );
}
