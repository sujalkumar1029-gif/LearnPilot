"use client";

import React, { useState } from 'react';
import { 
  Search, Bell, Moon, Sun, Monitor, Command, Flame, Award, 
  Sparkles, AlertTriangle, ChevronDown, Navigation, Radio, LogIn, LogOut, UserCheck
} from 'lucide-react';
import { CommandPalette } from './ui/CommandPalette';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import StudentAuthModal from './StudentAuthModal';

interface HeaderProps {
  activeTabTitle: string;
  onNavigate?: (tab: string) => void;
}

export default function Header({ activeTabTitle, onNavigate }: HeaderProps) {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const { user, isAuthenticated, logout } = useAuth();

  const [isCommandOpen, setIsCommandOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isThemeMenuOpen, setIsThemeMenuOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const initials = user?.full_name 
    ? user.full_name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
    : 'LP';

  const destination = user?.destination || user?.target_role || "AI / ML Engineer";
  const streak = user?.streak || 0;
  const xp = user?.xp || 0;

  const notifications = [
    { id: 1, title: 'GPS Telemetry Active', msg: 'System monitoring your real-time learning route.', time: 'Now', icon: Sparkles, color: 'text-successGreen' },
  ];

  return (
    <>
      <header className="h-16 bg-surface/90 backdrop-blur-xl border-b border-cardBorder px-6 flex items-center justify-between sticky top-0 z-30 select-none transition-colors duration-250">
        {/* Left: Destination HUD Panel */}
        <div className="flex items-center space-x-4">
          <div className="hidden xl:flex items-center space-x-3 px-3.5 py-1.5 bg-surfaceElevated border border-cardBorder rounded-xl text-xs font-mono">
            <span className="text-textMuted font-bold uppercase">DESTINATION:</span>
            <span className="text-textPrimary font-extrabold flex items-center gap-1.5 uppercase">
              <Navigation className="w-3.5 h-3.5 text-primaryAccent fill-primaryAccent" />
              {destination}
            </span>
            <span className="text-cardBorder">|</span>
            <span className="text-successGreen font-bold">LVL {user?.level || 1}</span>
            <span className="text-cardBorder">|</span>
            <span className="text-warningAmber font-bold">{xp} XP</span>
          </div>

          <div className="xl:hidden flex items-center space-x-2">
            <h2 className="text-base font-black text-textPrimary tracking-tight">{activeTabTitle}</h2>
          </div>
        </div>

        {/* Center: Command Palette Trigger */}
        <button
          onClick={() => setIsCommandOpen(true)}
          className="hidden md:flex items-center space-x-3 px-4 py-2 bg-surfaceElevated border border-cardBorder hover:border-primaryAccent/50 rounded-xl text-textSecondary hover:text-textPrimary transition-all text-xs w-72 shadow-inner"
        >
          <Search className="w-3.5 h-3.5 text-primaryAccent" />
          <span className="flex-1 text-left font-mono">Run navigation command...</span>
          <kbd className="inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-mono text-textMuted bg-surfaceHover rounded border border-cardBorder">
            <Command className="w-2.5 h-2.5" /> K
          </kbd>
        </button>

        {/* Right: Flight Controls & Telemetry */}
        <div className="flex items-center space-x-3">
          {/* Daily Flight Streak */}
          <div className="hidden sm:flex items-center space-x-1.5 px-3 py-1.5 bg-warningAmber/10 border border-warningAmber/30 rounded-xl text-warningAmber text-xs font-mono font-bold">
            <Flame className="w-4 h-4 fill-warningAmber animate-bounce" />
            <span>{streak}D STREAK</span>
          </div>

          {/* Flight XP */}
          <div className="hidden sm:flex items-center space-x-1.5 px-3 py-1.5 bg-secondaryAccent/10 border border-secondaryAccent/30 rounded-xl text-secondaryAccent text-xs font-mono font-bold">
            <Award className="w-4 h-4 text-secondaryAccent" />
            <span>{xp.toLocaleString()} XP</span>
          </div>

          {/* AI Copilot Trigger */}
          <button
            onClick={() => onNavigate?.('ai-tutor')}
            className="flex items-center space-x-1.5 px-3 py-1.5 bg-gradient-to-r from-secondaryAccent/20 to-aiCyan/20 border border-aiCyan/40 rounded-xl text-xs font-bold text-textPrimary hover:border-aiCyan transition-all shadow-aiGlow cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-aiCyan animate-pulse" />
            <span className="hidden lg:inline">AI COPILOT</span>
          </button>

          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
              className="p-2 rounded-xl bg-surfaceElevated border border-cardBorder text-textSecondary hover:text-textPrimary hover:border-primaryAccent/50 transition-all relative cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-primaryAccent animate-ping" />
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-primaryAccent" />
            </button>

            {isNotificationsOpen && (
              <div className="absolute right-0 mt-2 w-80 bg-background border border-cardBorder rounded-2xl shadow-large p-3 z-50 animate-fade-in space-y-2">
                <div className="flex items-center justify-between pb-2 border-b border-cardBorder px-2 font-mono">
                  <span className="text-xs font-bold text-textPrimary uppercase">GPS Telemetry Alerts</span>
                  <span className="text-[10px] text-primaryAccent font-semibold cursor-pointer">Clear</span>
                </div>
                <div className="space-y-1.5 max-h-64 overflow-y-auto">
                  {notifications.map((n) => {
                    const Icon = n.icon;
                    return (
                      <div key={n.id} className="p-2.5 bg-surfaceElevated rounded-xl border border-cardBorder flex items-start gap-2.5">
                        <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${n.color}`} />
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-bold text-textPrimary flex justify-between">
                            <span>{n.title}</span>
                            <span className="text-[10px] text-textMuted font-mono">{n.time}</span>
                          </div>
                          <p className="text-[11px] text-textSecondary mt-0.5 leading-snug">{n.msg}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* 3-State Theme Toggle (Dark / Light / System) */}
          <div className="relative">
            <button
              onClick={() => setIsThemeMenuOpen(!isThemeMenuOpen)}
              className="p-2 rounded-xl bg-surfaceElevated border border-cardBorder text-textSecondary hover:text-textPrimary transition-all flex items-center gap-1 text-xs cursor-pointer"
              title="Theme Switcher"
            >
              {resolvedTheme === 'dark' ? (
                <Moon className="w-4 h-4 text-primaryAccent" />
              ) : (
                <Sun className="w-4 h-4 text-warningAmber" />
              )}
            </button>

            {isThemeMenuOpen && (
              <div className="absolute right-0 mt-2 w-36 bg-surface border border-cardBorder rounded-xl shadow-large p-1 z-50 animate-fade-in text-xs space-y-0.5">
                <button
                  onClick={() => { setTheme('dark'); setIsThemeMenuOpen(false); }}
                  className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer ${
                    theme === 'dark' ? 'bg-primaryAccent/15 text-primaryAccent font-bold' : 'text-textSecondary hover:bg-surfaceHover'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5" /> <span>☾ Dark</span>
                </button>
                <button
                  onClick={() => { setTheme('light'); setIsThemeMenuOpen(false); }}
                  className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer ${
                    theme === 'light' ? 'bg-primaryAccent/15 text-primaryAccent font-bold' : 'text-textSecondary hover:bg-surfaceHover'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5 text-warningAmber" /> <span>☀ Light</span>
                </button>
                <button
                  onClick={() => { setTheme('system'); setIsThemeMenuOpen(false); }}
                  className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer ${
                    theme === 'system' ? 'bg-primaryAccent/15 text-primaryAccent font-bold' : 'text-textSecondary hover:bg-surfaceHover'
                  }`}
                >
                  <Monitor className="w-3.5 h-3.5" /> <span>◐ System</span>
                </button>
              </div>
            )}
          </div>

          {/* Student Auth & Profile Dropdown */}
          <div className="relative">
            {isAuthenticated && user ? (
              <button
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="flex items-center gap-2 pl-2 pr-1 py-1 rounded-xl bg-surfaceElevated border border-cardBorder hover:border-primaryAccent/40 transition-all text-xs cursor-pointer"
              >
                <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-primaryAccent to-aiCyan flex items-center justify-center font-bold text-white text-xs">
                  {initials}
                </div>
                <div className="hidden lg:block text-left">
                  <div className="text-xs font-bold text-textPrimary leading-none">{user.full_name}</div>
                  <div className="text-[9px] text-textMuted font-mono mt-0.5">{user.student_id || 'STU-2026'}</div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-textMuted" />
              </button>
            ) : (
              <button
                onClick={() => setIsAuthModalOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-primaryAccent text-white text-xs font-bold rounded-xl shadow-indigoGlow hover:opacity-90 transition-all cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Student Login</span>
              </button>
            )}

            {isProfileOpen && user && (
              <div className="absolute right-0 mt-2 w-64 bg-surface border border-cardBorder rounded-2xl shadow-large p-2 z-50 animate-fade-in space-y-1 text-xs">
                {/* User Header Info Card */}
                <div className="p-3 bg-surfaceElevated rounded-xl border border-cardBorder space-y-1 mb-1">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-primaryAccent via-secondaryAccent to-aiCyan flex items-center justify-center font-black text-white text-sm shadow-subtle shrink-0">
                      {initials}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-black text-textPrimary truncate">{user.full_name}</div>
                      <div className="text-[11px] text-textMuted truncate">{user.email}</div>
                    </div>
                  </div>
                  <div className="pt-2 border-t border-cardBorder/60 flex items-center justify-between text-[10px] font-mono">
                    <span className="px-1.5 py-0.5 rounded bg-primaryAccent/15 text-primaryAccent font-bold">
                      Account: {user.account_type || 'Student'}
                    </span>
                    <span className="text-textMuted font-bold">
                      ID: {user.student_id || 'PILOT-732AB5'}
                    </span>
                  </div>
                </div>

                {/* Navigation Items */}
                <button
                  onClick={() => { onNavigate?.('profile'); setIsProfileOpen(false); }}
                  className="w-full text-left px-3 py-2 font-medium text-textSecondary hover:text-textPrimary hover:bg-surfaceHover rounded-xl transition-colors flex items-center justify-between cursor-pointer"
                >
                  <span>My Profile</span>
                </button>
                <button
                  onClick={() => { onNavigate?.('academic-profile'); setIsProfileOpen(false); }}
                  className="w-full text-left px-3 py-2 font-medium text-textSecondary hover:text-textPrimary hover:bg-surfaceHover rounded-xl transition-colors flex items-center justify-between cursor-pointer"
                >
                  <span>Academic Profile</span>
                </button>
                <button
                  onClick={() => { onNavigate?.('analytics'); setIsProfileOpen(false); }}
                  className="w-full text-left px-3 py-2 font-medium text-textSecondary hover:text-textPrimary hover:bg-surfaceHover rounded-xl transition-colors flex items-center justify-between cursor-pointer"
                >
                  <span>Learning Progress</span>
                </button>
                <button
                  onClick={() => { onNavigate?.('settings-ai'); setIsProfileOpen(false); }}
                  className="w-full text-left px-3 py-2 font-medium text-textSecondary hover:text-textPrimary hover:bg-surfaceHover rounded-xl transition-colors flex items-center justify-between cursor-pointer"
                >
                  <span>AI Learning Preferences</span>
                </button>
                <button
                  onClick={() => { onNavigate?.('career'); setIsProfileOpen(false); }}
                  className="w-full text-left px-3 py-2 font-medium text-textSecondary hover:text-textPrimary hover:bg-surfaceHover rounded-xl transition-colors flex items-center justify-between cursor-pointer"
                >
                  <span>Career GPS</span>
                </button>
                <button
                  onClick={() => { onNavigate?.('settings'); setIsProfileOpen(false); }}
                  className="w-full text-left px-3 py-2 font-medium text-textSecondary hover:text-textPrimary hover:bg-surfaceHover rounded-xl transition-colors flex items-center justify-between cursor-pointer"
                >
                  <span>Settings</span>
                </button>
                <button
                  onClick={() => { onNavigate?.('settings-security'); setIsProfileOpen(false); }}
                  className="w-full text-left px-3 py-2 font-medium text-textSecondary hover:text-textPrimary hover:bg-surfaceHover rounded-xl transition-colors flex items-center justify-between cursor-pointer"
                >
                  <span>Security</span>
                </button>

                <div className="pt-1 border-t border-cardBorder">
                  <button
                    onClick={() => { logout(); setIsProfileOpen(false); }}
                    className="w-full text-left px-3 py-2 font-semibold text-dangerRose hover:bg-dangerRose/10 rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" /> Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      <StudentAuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />

      <CommandPalette
        isOpen={isCommandOpen}
        onClose={() => setIsCommandOpen(false)}
        onSelectTab={(tab) => {
          onNavigate?.(tab);
          setIsCommandOpen(false);
        }}
      />
    </>
  );
}
