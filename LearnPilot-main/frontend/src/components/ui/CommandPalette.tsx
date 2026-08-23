"use client";

import React, { useState, useEffect } from 'react';
import { 
  Search, LayoutDashboard, Target, Activity, HelpCircle, MapPin, 
  Sparkles, Sliders, MessageSquare, Award, BookOpen, Swords, ShieldAlert,
  Flame, Scan, BarChart3, Crosshair, Users, Layers
} from 'lucide-react';
import { Modal } from './Modal';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTab: (tab: string) => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  onSelectTab,
}) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!isOpen) setQuery('');
  }, [isOpen]);

  const commands = [
    { id: 'dashboard', title: 'GPS Master Dashboard', category: 'MAIN', icon: LayoutDashboard },
    { id: 'learn', title: 'Interactive Learning System', category: 'MAIN', icon: BookOpen },
    { id: 'practice', title: 'Adaptive Practice Engine', category: 'MAIN', icon: Target },
    { id: 'ai-tutor', title: 'AI Tutor & 7 Learning Modes', category: 'AI & AGENTS', icon: MessageSquare },
    { id: 'scan-learn', title: 'Scan & Learn OCR Analyzer', category: 'AI & AGENTS', icon: Scan },
    { id: 'ai-interview', title: 'AI Mock Interview Simulator', category: 'AI & AGENTS', icon: Crosshair },
    { id: 'games', title: 'Educational Games & Battles', category: 'GAMIFICATION', icon: Swords },
    { id: 'challenges', title: 'Daily Challenges & Quizzes', category: 'GAMIFICATION', icon: Flame },
    { id: 'leaderboard', title: 'XP Leaderboard & Ranks', category: 'GAMIFICATION', icon: Award },
    { id: 'analytics', title: 'Learning Analytics & Skill Heatmap', category: 'ANALYTICS & CAREER', icon: BarChart3 },
    { id: 'planner', title: 'AI Study Planner & Goals', category: 'ANALYTICS & CAREER', icon: MapPin },
    { id: 'career', title: 'Career Roadmap & Skill Gap', category: 'ANALYTICS & CAREER', icon: Layers },
    { id: 'mistakes', title: 'Mistake Notebook & Revision', category: 'LIBRARY', icon: ShieldAlert },
    { id: 'resources', title: 'Learning Resource Hub', category: 'LIBRARY', icon: Sparkles },
    { id: 'profile', title: 'Learner Profile & XP Settings', category: 'LIBRARY', icon: Users },
  ];

  const filteredCommands = commands.filter((cmd) =>
    cmd.title.toLowerCase().includes(query.toLowerCase()) ||
    cmd.category.toLowerCase().includes(query.toLowerCase())
  );

  const handleExecute = (id: string) => {
    onSelectTab(id);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidth="xl">
      <div className="-m-6">
        {/* Search Header */}
        <div className="flex items-center px-4 py-3.5 border-b border-cardBorder/80 bg-background/40">
          <Search className="w-5 h-5 text-blue-400 mr-3" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a command or search view (e.g., AI Tutor, Games, Practice)..."
            className="w-full bg-transparent text-sm text-white placeholder-slate-500 focus:outline-none"
            autoFocus
          />
          <kbd className="px-2 py-1 text-[10px] font-semibold text-slate-400 bg-slate-800 rounded border border-slate-700">
            ESC
          </kbd>
        </div>

        {/* Results List */}
        <div className="max-h-96 overflow-y-auto p-3 space-y-1">
          {filteredCommands.length === 0 ? (
            <div className="py-8 text-center text-slate-500 text-sm">
              No matching commands found.
            </div>
          ) : (
            filteredCommands.map((cmd) => {
              const Icon = cmd.icon;
              return (
                <button
                  key={cmd.id}
                  onClick={() => handleExecute(cmd.id)}
                  className="w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-left hover:bg-blue-600/15 hover:border hover:border-blue-500/30 text-slate-300 hover:text-white transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-slate-800/80 group-hover:bg-blue-500/20 flex items-center justify-center text-slate-400 group-hover:text-blue-400 transition-colors">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold">{cmd.title}</div>
                      <div className="text-[10px] text-slate-500 uppercase font-mono">{cmd.category}</div>
                    </div>
                  </div>
                  <span className="text-xs text-blue-400 font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                    Jump to →
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </Modal>
  );
};
