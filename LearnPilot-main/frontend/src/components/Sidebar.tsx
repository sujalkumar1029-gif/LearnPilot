"use client";

import React, { useState } from 'react';
import { 
  Compass, Navigation, Map, Target, MessageSquare, Scan, Sliders, 
  Swords, Flame, Award, BarChart3, Layers, ShieldAlert, 
  Sparkles, UserCheck, Radio, LogIn
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import StudentAuthModal from './StudentAuthModal';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function Sidebar({ activeTab, setActiveTab }: SidebarProps) {
  const { user, isAuthenticated } = useAuth();
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  const consoleGroups = [
    {
      group: 'COMMAND CENTER',
      items: [
        { id: 'dashboard', label: 'Navigation Cockpit', icon: Navigation, badge: 'GPS LIVE' },
        { id: 'learn', label: 'Learning Map', icon: Map },
        { id: 'practice', label: 'Training Deck', icon: Target },
      ]
    },
    {
      group: 'AI COPILOT',
      items: [
        { id: 'ai-tutor', label: 'AI Copilot & Modes', icon: MessageSquare, badge: '7 Modes' },
        { id: 'scan-learn', label: 'Scan & Learn OCR', icon: Scan },
        { id: 'planner', label: 'GPS Reroute Simulator', icon: Sliders },
      ]
    },
    {
      group: 'FLIGHT TRAINING',
      items: [
        { id: 'games', label: 'Training Arena', icon: Swords, badge: '5 Games' },
        { id: 'challenges', label: 'Daily Missions', icon: Flame },
        { id: 'leaderboard', label: 'Flight Rankings', icon: Award },
      ]
    },
    {
      group: 'TELEMETRY & CAREER',
      items: [
        { id: 'analytics', label: 'Knowledge Constellation', icon: BarChart3 },
        { id: 'career', label: 'Mission Control Career', icon: Layers },
      ]
    },
    {
      group: 'LOGBOOK & CREDENTIALS',
      items: [
        { id: 'mistakes', label: 'Mistake Logbook', icon: ShieldAlert, badge: 'AI Detect' },
        { id: 'resources', label: 'Resource Radar', icon: Sparkles },
        { id: 'profile', label: 'Pilot Credentials', icon: UserCheck },
      ]
    }
  ];

  return (
    <aside className="w-64 bg-background border-r border-cardBorder flex flex-col min-h-screen shrink-0 z-40 select-none transition-colors duration-250">
      {/* Console Header */}
      <div className="p-4 border-b border-cardBorder flex items-center space-x-3 bg-surface">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-primaryAccent via-secondaryAccent to-aiCyan flex items-center justify-center text-white shadow-indigoGlow">
          <Compass className="w-5 h-5 animate-spin" style={{ animationDuration: '16s' }} />
        </div>
        <div>
          <div className="flex items-center gap-1.5">
            <h1 className="font-black text-base text-textPrimary tracking-wider">LEARNPILOT</h1>
            <span className="text-[9px] font-black uppercase px-1.5 py-0.2 bg-primaryAccent/20 text-primaryAccent border border-primaryAccent/30 rounded">4.0</span>
          </div>
          <p className="text-[10px] text-aiCyan font-mono tracking-tight flex items-center gap-1">
            <Radio className="w-3 h-3 animate-pulse" /> GPS ACTIVE
          </p>
        </div>
      </div>

      {/* Pilot Profile Telemetry Box */}
      <div className="px-3.5 py-3 mx-3 my-3 bg-surfaceElevated rounded-xl border border-cardBorder shadow-subtle space-y-2">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[10px] font-mono text-textMuted uppercase tracking-widest">Active Student</div>
            <div className="text-xs font-black text-textPrimary tracking-tight truncate max-w-[120px]">
              {user ? user.full_name : 'Guest Learner'}
            </div>
          </div>
          {user ? (
            <div className="flex items-center gap-1 px-2 py-0.5 bg-warningAmber/15 border border-warningAmber/30 rounded text-warningAmber text-[10px] font-bold font-mono">
              <Flame className="w-3 h-3 fill-warningAmber" /> {user.streak || 0}D
            </div>
          ) : (
            <button
              onClick={() => setIsAuthOpen(true)}
              className="px-2 py-0.5 bg-primaryAccent text-white rounded text-[10px] font-bold flex items-center gap-1 cursor-pointer"
            >
              <LogIn className="w-3 h-3" /> Login
            </button>
          )}
        </div>
        <div className="space-y-1">
          <div className="flex justify-between text-[10px] font-mono">
            <span className="text-textSecondary truncate max-w-[90px]">Target: {user?.destination || user?.target_role || 'AI/ML'}</span>
            <span className="text-successGreen font-bold">Lvl {user?.level || 1}</span>
          </div>
          <div className="h-1.5 w-full bg-background rounded-full overflow-hidden p-0.5 border border-cardBorder">
            <div 
              className="h-full bg-gradient-to-r from-primaryAccent via-secondaryAccent to-successGreen rounded-full" 
              style={{ width: `${Math.max(5, (user?.xp || 0) % 100)}%` }} 
            />
          </div>
        </div>
      </div>

      {/* Navigation Groups */}
      <nav className="flex-1 px-2 py-1 space-y-4 overflow-y-auto max-h-[calc(100vh-210px)]">
        {consoleGroups.map((group) => (
          <div key={group.group} className="space-y-1">
            <div className="px-3 text-[9px] font-black text-textMuted tracking-widest uppercase font-mono">
              {group.group}
            </div>
            {group.items.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`relative w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs transition-all duration-180 ease-smooth cursor-pointer ${
                    isActive
                      ? 'bg-primaryAccent/15 text-textPrimary border border-primaryAccent/30 font-bold shadow-subtle'
                      : 'text-inactiveNav hover:text-textPrimary hover:bg-surfaceHover font-medium'
                  }`}
                >
                  {/* Left Active Bar Indicator */}
                  {isActive && (
                    <span className="absolute left-0 top-2 bottom-2 w-1 bg-primaryAccent rounded-r" />
                  )}
                  <div className="flex items-center space-x-2.5 pl-1">
                    <Icon className={`w-4 h-4 shrink-0 transition-colors ${isActive ? 'text-primaryAccent' : 'text-textMuted'}`} />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className="px-1.5 py-0.5 text-[9px] font-mono font-bold bg-primaryAccent/20 text-primaryAccent rounded border border-primaryAccent/30">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="p-3 border-t border-cardBorder text-[10px] font-mono text-textMuted flex justify-between items-center bg-background">
        <span>LEARNPILOT v4.0</span>
        <span className="text-successGreen flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-successGreen animate-ping" /> ONLINE
        </span>
      </div>

      <StudentAuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />
    </aside>
  );
}
