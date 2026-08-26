"use client";

import React, { useEffect, useState } from 'react';
import { 
  Flame, Clock, CheckCircle2, Play, AlertCircle, Sparkles, RefreshCcw, 
  ArrowRight, ShieldCheck, HelpCircle, Layers, Calendar, Filter, FastForward,
  Activity, Check, Pause, Award
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { SkeletonLoader } from '../ui/SkeletonLoader';
import { api } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';

interface DailyMissionHubViewProps {
  onNavigate: (tab: string) => void;
}

export default function DailyMissionHubView({ onNavigate }: DailyMissionHubViewProps) {
  const { user, refreshUser } = useAuth();
  const [overview, setOverview] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeFilter, setActiveFilter] = useState<'All' | 'In Progress' | 'Completed' | 'Overdue'>('All');

  // Active Timer State
  const [activeTimerMission, setActiveTimerMission] = useState<any>(null);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  
  // AI Reason Modal State
  const [selectedAIReason, setSelectedAIReason] = useState<{ title: string; reason: string } | null>(null);

  const fetchOverview = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.getTodayMissions();
      setOverview(data);
    } catch (err: any) {
      setError('Unable to load Daily Mission telemetry. Please check your backend connection.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, []);

  // Timer Effect
  useEffect(() => {
    let interval: any = null;
    if (isTimerRunning && activeTimerMission) {
      interval = setInterval(() => {
        setTimerSeconds(prev => prev + 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, activeTimerMission]);

  const handleGenerateAIPlan = async () => {
    setLoading(true);
    try {
      await api.generateAIDailyPlan();
      await fetchOverview();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleStartMission = async (mission: any) => {
    try {
      await api.startMission(mission.id);
      setActiveTimerMission(mission);
      setTimerSeconds(mission.time_spent_seconds || 0);
      setIsTimerRunning(true);
      await fetchOverview();
    } catch (err) {
      console.error(err);
    }
  };

  const handleCompleteMission = async (missionId: string) => {
    try {
      await api.completeMission(missionId);
      setIsTimerRunning(false);
      setActiveTimerMission(null);
      await refreshUser();
      await fetchOverview();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSkipMission = async (missionId: string) => {
    try {
      await api.skipMission(missionId);
      await fetchOverview();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6 max-w-7xl mx-auto select-none animate-pulse">
        <SkeletonLoader className="h-44 rounded-3xl w-full" />
        <SkeletonLoader className="h-32 rounded-3xl w-full" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <SkeletonLoader className="h-60 rounded-3xl" />
          <SkeletonLoader className="h-60 rounded-3xl" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-12 text-center max-w-lg mx-auto space-y-4">
        <div className="w-12 h-12 mx-auto rounded-2xl bg-dangerRose/15 border border-dangerRose/30 flex items-center justify-center text-dangerRose">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold text-textPrimary">Daily Mission Telemetry Failed</h2>
        <p className="text-xs text-textSecondary">{error}</p>
        <Button variant="primary" onClick={fetchOverview} leftIcon={<RefreshCcw className="w-4 h-4" />}>
          Retry Connection
        </Button>
      </div>
    );
  }

  const missions = overview?.missions || [];
  const filteredMissions = missions.filter((m: any) => {
    if (activeFilter === 'All') return true;
    if (activeFilter === 'In Progress') return m.status === 'In Progress';
    if (activeFilter === 'Completed') return m.status === 'Completed';
    if (activeFilter === 'Overdue') return m.status === 'Overdue' || m.status === 'Skipped';
    return true;
  });

  const formatSeconds = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto select-none animate-page-enter">
      {/* 1. TODAY'S OVERVIEW HUD PANEL */}
      <div className="p-6 bg-surface border border-cardBorder rounded-3xl shadow-large relative overflow-hidden transition-colors duration-250">
        <div className="absolute -top-20 -left-20 w-80 h-80 bg-primaryAccent/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-aiCyan/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-cardBorder/60 pb-3">
            <div className="space-y-0.5">
              <div className="text-[10px] font-mono text-textMuted uppercase font-bold tracking-widest flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-primaryAccent" /> {overview?.date_str}
              </div>
              <h1 className="text-2xl font-black text-textPrimary tracking-tight">
                {overview?.greeting}
              </h1>
            </div>
            <div className="flex items-center gap-2">
              <div className="px-3 py-1.5 bg-warningAmber/15 border border-warningAmber/30 rounded-2xl flex items-center gap-1.5 text-xs font-mono font-bold text-warningAmber">
                <Flame className="w-4 h-4 fill-warningAmber" /> {overview?.streak_days || 0} DAY STREAK
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleGenerateAIPlan}
                leftIcon={<Sparkles className="w-3.5 h-3.5 text-primaryAccent" />}
              >
                Regenerate AI Plan
              </Button>
            </div>
          </div>

          {/* HUD Progress Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-1">
            <div className="p-4 bg-surfaceElevated rounded-2xl border border-cardBorder space-y-1">
              <div className="text-[10px] font-mono text-textMuted uppercase font-bold">Daily Completion</div>
              <div className="text-2xl font-black text-successGreen">{overview?.completion_pct}%</div>
              <div className="h-1.5 w-full bg-background rounded-full overflow-hidden border border-cardBorder">
                <div className="h-full bg-successGreen rounded-full" style={{ width: `${overview?.completion_pct}%` }} />
              </div>
            </div>

            <div className="p-4 bg-surfaceElevated rounded-2xl border border-cardBorder space-y-1">
              <div className="text-[10px] font-mono text-textMuted uppercase font-bold">Study Time Planned</div>
              <div className="text-2xl font-black text-textPrimary">
                {Math.floor((overview?.completed_minutes || 0) / 60)}h {(overview?.completed_minutes || 0) % 60}m 
                <span className="text-xs text-textMuted font-normal"> / {Math.floor((overview?.planned_minutes || 0) / 60)}h {(overview?.planned_minutes || 0) % 60}m</span>
              </div>
              <div className="text-[10px] font-mono text-textSecondary">{overview?.remaining_minutes}m remaining today</div>
            </div>

            <div className="p-4 bg-surfaceElevated rounded-2xl border border-cardBorder space-y-1">
              <div className="text-[10px] font-mono text-textMuted uppercase font-bold">Missions Tracker</div>
              <div className="text-2xl font-black text-primaryAccent">
                {overview?.completed_count} <span className="text-xs text-textMuted font-normal">completed</span>
              </div>
              <div className="text-[10px] font-mono text-textSecondary">{overview?.remaining_count} missions remaining</div>
            </div>

            <div className="p-4 bg-surfaceElevated rounded-2xl border border-cardBorder space-y-1">
              <div className="text-[10px] font-mono text-textMuted uppercase font-bold">Flight XP</div>
              <div className="text-2xl font-black text-secondaryAccent">
                {(user?.xp || 0).toLocaleString()} XP
              </div>
              <div className="text-[10px] font-mono text-successGreen">Level {user?.level || 1} Pilot</div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. AI GENERATED DAILY PLAN BANNER */}
      <Card glow className="bg-gradient-to-r from-primaryAccent/10 via-surface to-aiCyan/10 border-primaryAccent/30">
        <CardHeader className="pb-2">
          <div className="flex items-center gap-2">
            <Badge variant="blue" pulse dot font-mono>AI DAILY PLAN 🧠</Badge>
            <span className="text-xs font-mono text-textMuted">• Recommended based on recent performance</span>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-xs font-semibold text-textSecondary">
            Based on your recent performance, target career role (<strong className="text-textPrimary">{user?.destination || 'AI/ML Engineer'}</strong>), and weak topic telemetry, LearnPilot AI prioritized these core missions today:
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {missions.map((m: any, idx: number) => (
              <div key={m.id || idx} className="p-3 bg-surfaceElevated border border-cardBorder rounded-xl space-y-1 text-xs">
                <div className="flex items-center justify-between text-[10px] font-mono">
                  <span className="font-bold text-primaryAccent uppercase">{idx + 1}. {m.subject}</span>
                  <span className="text-textMuted">{m.estimated_minutes} min</span>
                </div>
                <div className="font-bold text-textPrimary truncate">{m.title}</div>
                <div className="text-[10px] text-textMuted line-clamp-1">{m.topic}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 3. DAILY MISSIONS FILTER TABS */}
      <div className="flex items-center justify-between border-b border-cardBorder pb-3">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-textMuted" />
          <span className="text-xs font-mono font-bold text-textMuted uppercase">Filter Missions:</span>
          {(['All', 'In Progress', 'Completed', 'Overdue'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveFilter(tab)}
              className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeFilter === tab
                  ? 'bg-primaryAccent text-white shadow-subtle'
                  : 'bg-surfaceElevated text-textMuted hover:text-textPrimary border border-cardBorder'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
        <div className="text-xs font-mono text-textMuted">
          Showing {filteredMissions.length} missions
        </div>
      </div>

      {/* 4. DAILY MISSION CARDS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredMissions.map((mission: any) => {
          const isDone = mission.status === 'Completed';
          const isInProgress = mission.status === 'In Progress';
          const isSkipped = mission.status === 'Skipped';

          return (
            <Card key={mission.id} glow={isInProgress} className={`space-y-4 border transition-all ${
              isDone ? 'border-successGreen/40 bg-successGreen/5' : isInProgress ? 'border-primaryAccent bg-primaryAccent/5' : 'border-cardBorder'
            }`}>
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start w-full">
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge variant="blue" font-mono>{mission.subject}</Badge>
                      <span className="text-xs font-mono text-textMuted">• {mission.topic}</span>
                    </div>
                    <h3 className="text-lg font-black text-textPrimary mt-1">{mission.title}</h3>
                  </div>

                  <Badge variant={isDone ? 'emerald' : isInProgress ? 'amber' : isSkipped ? 'rose' : 'slate'}>
                    {mission.status}
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                <p className="text-xs text-textSecondary leading-relaxed">
                  {mission.description}
                </p>

                {/* Attributes Grid */}
                <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono">
                  <div className="p-2 bg-surfaceElevated rounded-xl border border-cardBorder">
                    <div className="text-[9px] text-textMuted uppercase font-bold">Difficulty</div>
                    <div className="font-bold text-textPrimary">{mission.difficulty}</div>
                  </div>
                  <div className="p-2 bg-surfaceElevated rounded-xl border border-cardBorder">
                    <div className="text-[9px] text-textMuted uppercase font-bold">Est. Time</div>
                    <div className="font-bold text-primaryAccent">{mission.estimated_minutes} mins</div>
                  </div>
                  <div className="p-2 bg-surfaceElevated rounded-xl border border-cardBorder">
                    <div className="text-[9px] text-textMuted uppercase font-bold">Priority</div>
                    <div className="font-bold text-warningAmber">{mission.priority}</div>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-mono">
                    <span className="text-textMuted">Progress</span>
                    <span className="font-bold text-textPrimary">{mission.progress_pct}%</span>
                  </div>
                  <div className="h-2 w-full bg-surfaceElevated rounded-full overflow-hidden border border-cardBorder">
                    <div 
                      className={`h-full rounded-full transition-all duration-300 ${
                        isDone ? 'bg-successGreen' : 'bg-primaryAccent'
                      }`}
                      style={{ width: `${mission.progress_pct}%` }} 
                    />
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-cardBorder/60">
                  <button
                    onClick={() => setSelectedAIReason({ title: mission.title, reason: mission.ai_why_reason })}
                    className="text-[11px] font-mono text-primaryAccent hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <HelpCircle className="w-3.5 h-3.5" /> AI Recommendation Reason
                  </button>

                  <div className="flex items-center gap-2">
                    {!isDone && (
                      <button
                        onClick={() => handleSkipMission(mission.id)}
                        className="px-2.5 py-1.5 bg-surfaceElevated hover:bg-cardBorder rounded-xl text-xs font-bold text-textMuted cursor-pointer"
                      >
                        Skip
                      </button>
                    )}

                    {!isDone && (
                      <Button
                        variant={isInProgress ? 'secondary' : 'primary'}
                        size="sm"
                        onClick={() => handleStartMission(mission)}
                        leftIcon={<Play className="w-3.5 h-3.5" />}
                      >
                        {isInProgress ? 'Continue Session' : 'Start Mission'}
                      </Button>
                    )}

                    {!isDone && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleCompleteMission(mission.id)}
                        leftIcon={<CheckCircle2 className="w-3.5 h-3.5 text-successGreen" />}
                      >
                        Complete
                      </Button>
                    )}

                    {isDone && (
                      <div className="flex items-center gap-1 text-xs font-bold font-mono text-successGreen">
                        <CheckCircle2 className="w-4 h-4" /> Mission Mastered
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* 5. LIVE TIMER MODAL */}
      {activeTimerMission && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fade-in select-none">
          <div className="w-full max-w-md bg-surface border border-cardBorder rounded-3xl shadow-large p-6 space-y-6 text-center relative overflow-hidden">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-primaryAccent/15 text-primaryAccent border border-primaryAccent/30 rounded-xl text-xs font-mono font-bold">
              <Activity className="w-3.5 h-3.5 animate-spin" /> LIVE MISSION SESSION
            </div>

            <div>
              <div className="text-xs font-mono text-textMuted uppercase">{activeTimerMission.subject} • {activeTimerMission.topic}</div>
              <h2 className="text-xl font-black text-textPrimary mt-1">{activeTimerMission.title}</h2>
            </div>

            {/* Stopwatch Display */}
            <div className="p-6 bg-surfaceElevated border border-cardBorder rounded-3xl space-y-1">
              <div className="text-5xl font-black font-mono text-primaryAccent tracking-wider">
                {formatSeconds(timerSeconds)}
              </div>
              <div className="text-xs font-mono text-textMuted">Planned: {activeTimerMission.estimated_minutes} minutes</div>
            </div>

            {/* Controls */}
            <div className="flex gap-3">
              <Button
                variant={isTimerRunning ? 'outline' : 'primary'}
                className="flex-1"
                onClick={() => setIsTimerRunning(!isTimerRunning)}
                leftIcon={isTimerRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              >
                {isTimerRunning ? 'Pause Timer' : 'Resume Timer'}
              </Button>

              <Button
                variant="primary"
                className="flex-1"
                onClick={() => handleCompleteMission(activeTimerMission.id)}
                leftIcon={<Check className="w-4 h-4" />}
              >
                Complete Mission
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* 6. AI REASON MODAL */}
      {selectedAIReason && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fade-in select-none">
          <div className="w-full max-w-md bg-surface border border-cardBorder rounded-3xl shadow-large p-6 space-y-4 relative">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primaryAccent" />
              <h3 className="text-base font-extrabold text-textPrimary">AI Recommendation Reason</h3>
            </div>
            <div className="text-xs font-mono text-textMuted uppercase">{selectedAIReason.title}</div>
            <div className="p-4 bg-surfaceElevated border border-cardBorder rounded-2xl text-xs text-textSecondary leading-relaxed">
              "{selectedAIReason.reason || 'Recommended based on your current subject sequence and target career requirements.'}"
            </div>
            <Button variant="primary" className="w-full" onClick={() => setSelectedAIReason(null)}>
              Got It
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
