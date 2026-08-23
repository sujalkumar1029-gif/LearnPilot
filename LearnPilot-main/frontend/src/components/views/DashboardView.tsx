"use client";

import React, { useEffect, useState } from 'react';
import { 
  Navigation, Sun, ShieldAlert, Sparkles, ArrowRight, Play, RefreshCcw, CheckCircle2, AlertTriangle, 
  Flame, Award, Layers, Target, MapPin, ChevronRight, Activity, Radio, AlertCircle
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { FocusModeModal } from '../ui/FocusModeModal';
import { GPSRecalculatingModal } from '../ui/GPSRecalculatingModal';
import { SkeletonLoader } from '../ui/SkeletonLoader';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';

interface DashboardViewProps {
  onNavigate: (tab: string) => void;
}

export default function DashboardView({ onNavigate }: DashboardViewProps) {
  const { user } = useAuth();
  const [isFocusOpen, setIsFocusOpen] = useState(false);
  const [isRecalculatingOpen, setIsRecalculatingOpen] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [roadmap, setRoadmap] = useState<any>(null);
  const [progressSummary, setProgressSummary] = useState<any>(null);
  const [skillTwin, setSkillTwin] = useState<any[]>([]);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError('');
    try {
      const [pathRes, summaryRes, twinRes] = await Promise.all([
        api.getCurrentRoadmap().catch(() => null),
        api.getProgressSummary().catch(() => null),
        api.getSkillTwin().catch(() => [])
      ]);

      setRoadmap(pathRes);
      setProgressSummary(summaryRes);
      setSkillTwin(twinRes);
    } catch (err: any) {
      setError('Unable to load your learning route. Please check your connection and retry.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Time of day greeting
  const getGreeting = () => {
    const hour = new Date().getHours();
    const name = user?.full_name ? user.full_name.split(' ')[0] : 'Learner';
    if (hour < 12) return `Good morning, ${name}.`;
    if (hour < 17) return `Welcome back, ${name}.`;
    return `Good evening, ${name}.`;
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6 max-w-7xl mx-auto select-none animate-pulse">
        <SkeletonLoader className="h-36 rounded-3xl w-full" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <SkeletonLoader className="lg:col-span-2 h-96 rounded-3xl" />
          <div className="space-y-6">
            <SkeletonLoader className="h-44 rounded-3xl" />
            <SkeletonLoader className="h-44 rounded-3xl" />
          </div>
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
        <h2 className="text-xl font-bold text-textPrimary">Unable to load your learning route</h2>
        <p className="text-xs text-textSecondary">{error}</p>
        <Button variant="primary" onClick={fetchDashboardData} leftIcon={<RefreshCcw className="w-4 h-4" />}>
          Retry Connection
        </Button>
      </div>
    );
  }

  const destination = user?.destination || user?.target_role || roadmap?.goal_name || "AI / ML Engineer";
  const hasBaseline = progressSummary?.has_baseline ?? false;
  const readinessPct = progressSummary?.outcome_readiness_pct ?? 0;
  const nodes = roadmap?.nodes || [];

  // Identify current position node
  const currentNode = nodes.find((n: any) => n.status === 'Available' || n.status === 'In Progress') || nodes[0];
  const nextAction = progressSummary?.next_best_action;

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto select-none animate-page-enter">
      {/* 1. DESTINATION HUD PANEL */}
      <div className="p-6 bg-card border border-cardBorder rounded-3xl shadow-large relative overflow-hidden transition-colors duration-250">
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-primaryAccent/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-aiCyan/5 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <Badge variant="blue" pulse dot>DESTINATION TELEMETRY</Badge>
              <span className="text-xs font-mono text-textMuted">• GPS ACTIVE</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-textPrimary tracking-tight flex items-center gap-2 uppercase">
              <Navigation className="w-7 h-7 text-primaryAccent fill-primaryAccent shrink-0" />
              DESTINATION: {destination}
            </h1>
            <p className="text-xs text-textSecondary max-w-2xl font-medium">
              {getGreeting()} Navigating toward Career Goal: <span className="text-textPrimary font-bold">{destination}</span>.
              {hasBaseline ? (
                <span> Current Readiness is <span className="text-successGreen font-bold">{readinessPct}%</span>.</span>
              ) : (
                <span> Complete your baseline assessment to calculate your readiness score.</span>
              )}
            </p>
          </div>

          {/* Quick HUD Metrics */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="px-4 py-2.5 bg-background border border-cardBorder rounded-2xl text-center">
              <div className="text-[10px] font-mono text-textMuted uppercase font-bold">Readiness</div>
              <div className="text-xl font-black text-successGreen">
                {hasBaseline ? `${readinessPct}%` : 'Not Assessed'}
              </div>
            </div>
            <div className="px-4 py-2.5 bg-background border border-cardBorder rounded-2xl text-center">
              <div className="text-[10px] font-mono text-textMuted uppercase font-bold">Flight XP</div>
              <div className="text-xl font-black text-secondaryAccent">
                {(user?.xp || 0).toLocaleString()}
              </div>
            </div>
            <div className="px-4 py-2.5 bg-background border border-cardBorder rounded-2xl text-center">
              <div className="text-[10px] font-mono text-textMuted uppercase font-bold">Streak</div>
              <div className="text-xl font-black text-warningAmber">
                {user?.streak || 0} DAYS
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsRecalculatingOpen(true)}
              leftIcon={<RefreshCcw className="w-3.5 h-3.5 text-primaryAccent" />}
            >
              Recalculate Route
            </Button>
          </div>
        </div>
      </div>

      {/* 2. MAIN LEARNING MAP & YOU ARE HERE CONTAINER */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Learning Route Node Graph */}
        <Card glow gradientBorder className="lg:col-span-2 space-y-4">
          <CardHeader>
            <div>
              <CardTitle icon={<MapPin className="w-5 h-5 text-primaryAccent" />}>Active Learning Route Navigation Map</CardTitle>
              <CardDescription>Topological route path connecting current position to target destination</CardDescription>
            </div>
            <Button variant="ghost" size="sm" onClick={() => onNavigate('learn')} rightIcon={<ChevronRight className="w-3.5 h-3.5" />}>
              Full Spatial Map
            </Button>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="relative py-2 px-1 space-y-3.5">
              {nodes.length > 0 ? (
                nodes.map((node: any, idx: number) => {
                  const isHere = currentNode && currentNode.id === node.id;
                  const isMastered = node.status === 'Completed';
                  const isLocked = node.status === 'Locked';

                  return (
                    <div key={node.id || idx} className={`relative flex items-center justify-between p-4 bg-surfaceElevated border border-cardBorder hover:border-primaryAccent/40 rounded-2xl transition-all ${
                      isHere ? 'border-primaryAccent bg-primaryAccent/5' : ''
                    }`}>
                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 ${
                          isMastered
                            ? 'bg-successGreen/20 text-successGreen border border-successGreen/30'
                            : isHere
                            ? 'bg-primaryAccent text-white border-2 border-secondaryAccent shadow-indigoGlow'
                            : 'bg-background text-textMuted border border-cardBorder'
                        }`}>
                          {isMastered ? <CheckCircle2 className="w-5 h-5 text-successGreen" /> : idx + 1}
                        </div>

                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-black text-textPrimary">{node.skill_name}</span>
                            {isHere && <Badge variant="blue" pulse dot>YOU ARE HERE</Badge>}
                            <Badge variant={isMastered ? 'emerald' : isHere ? 'amber' : 'slate'}>
                              {node.status}
                            </Badge>
                          </div>
                          {node.reroute_reason && (
                            <div className="text-xs text-dangerRose mt-1 font-semibold flex items-center gap-1">
                              <AlertTriangle className="w-3.5 h-3.5" /> {node.reroute_reason}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        {isHere && (
                          <Button variant="primary" size="sm" onClick={() => onNavigate('practice')} rightIcon={<Play className="w-3.5 h-3.5" />}>
                            Start Route
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="p-8 text-center text-textMuted space-y-2">
                  <p>YOUR JOURNEY STARTS HERE</p>
                  <Button variant="primary" onClick={() => onNavigate('onboarding')}>
                    Set Your Goals & Generate Route
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Right 1 Col: YOU ARE HERE & NEXT TURN CARDS */}
        <div className="space-y-6">
          {/* YOU ARE HERE SIGNATURE CARD */}
          <Card glow className="bg-gradient-to-br from-primaryAccent/15 via-card to-background border-primaryAccent/40">
            <CardHeader className="pb-2">
              <Badge variant="blue" pulse dot>YOU ARE HERE</Badge>
              <span className="text-xs font-mono text-textMuted">
                {currentNode ? `Node #${currentNode.step_order}` : 'STARTING POINT'}
              </span>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="text-lg font-black text-textPrimary">
                  {currentNode ? currentNode.skill_name : 'STARTING POINT'}
                </h3>
                <div className="text-xs text-textSecondary mt-0.5">
                  {hasBaseline ? 'Active Milestone' : 'Complete baseline assessment to fix position.'}
                </div>
              </div>

              {!hasBaseline ? (
                <div className="p-3 bg-primaryAccent/10 border border-primaryAccent/30 rounded-xl space-y-1">
                  <div className="text-xs font-bold text-primaryAccent flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" /> Baseline Assessment Required
                  </div>
                  <p className="text-xs text-textSecondary">
                    Take your baseline diagnostic assessment to evaluate your starting knowledge.
                  </p>
                </div>
              ) : (
                <div className="p-3 bg-surfaceElevated border border-cardBorder rounded-xl text-xs text-textSecondary">
                  {currentNode?.reroute_reason || 'Proceed with your next practice session on this milestone.'}
                </div>
              )}

              <Button 
                variant="primary" 
                className="w-full" 
                onClick={() => onNavigate(hasBaseline ? 'practice' : 'assessment')} 
                leftIcon={<Play className="w-4 h-4" />}
              >
                {hasBaseline ? 'Start Route Session' : 'START ASSESSMENT'}
              </Button>
            </CardContent>
          </Card>

          {/* NEXT TURN NAVIGATION CARD */}
          <Card glow className="bg-gradient-to-br from-successGreen/15 via-card to-background border-successGreen/40">
            <CardHeader className="pb-2">
              <Badge variant="emerald">NEXT TURN</Badge>
              <span className="text-xs font-mono text-textMuted">Adaptive Recommendation</span>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <h4 className="text-sm font-bold text-textPrimary">
                  {nextAction?.action_title || 'Start Learning Milestone'}
                </h4>
                <p className="text-xs text-textSecondary mt-1 leading-relaxed">
                  {nextAction?.reason || 'Recommended based on your destination and skill sequence.'}
                </p>
              </div>
              <div className="flex gap-2 pt-1">
                <Button variant="primary" size="sm" className="flex-1" onClick={() => onNavigate('practice')} rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                  Start Turn
                </Button>
                <Button variant="outline" size="sm" onClick={() => onNavigate('ai-tutor')}>
                  Ask Copilot
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* 3. LEARNING WEATHER & KNOWLEDGE TRAFFIC MONITORS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* LEARNING WEATHER CARD */}
        <Card className="bg-card border-cardBorder">
          <CardHeader>
            <CardTitle icon={<Sun className="w-5 h-5 text-warningAmber" />}>Today's Learning Weather</CardTitle>
            <Badge variant={hasBaseline ? 'amber' : 'slate'}>
              {hasBaseline ? '☀ Active Learning' : 'Collecting Baseline Data'}
            </Badge>
          </CardHeader>
          <CardContent className="space-y-4">
            {hasBaseline ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center font-mono">
                <div className="p-3 bg-background rounded-xl border border-cardBorder">
                  <div className="text-[10px] text-textMuted uppercase">Focus</div>
                  <div className="text-base font-bold text-successGreen">Active</div>
                </div>
                <div className="p-3 bg-background rounded-xl border border-cardBorder">
                  <div className="text-[10px] text-textMuted uppercase">Streak</div>
                  <div className="text-base font-bold text-secondaryAccent">{user?.streak || 0}D</div>
                </div>
                <div className="p-3 bg-background rounded-xl border border-cardBorder">
                  <div className="text-[10px] text-textMuted uppercase">XP</div>
                  <div className="text-base font-bold text-warningAmber">{user?.xp || 0}</div>
                </div>
                <div className="p-3 bg-background rounded-xl border border-cardBorder">
                  <div className="text-[10px] text-textMuted uppercase">Level</div>
                  <div className="text-base font-bold text-textSecondary">Lvl {user?.level || 1}</div>
                </div>
              </div>
            ) : (
              <div className="p-4 bg-background rounded-xl border border-cardBorder text-xs text-textMuted text-center">
                Collecting baseline data... Complete practice sessions to generate your learning weather forecast.
              </div>
            )}
          </CardContent>
        </Card>

        {/* KNOWLEDGE TRAFFIC CARD */}
        <Card className="bg-card border-cardBorder">
          <CardHeader>
            <CardTitle icon={<Radio className="w-5 h-5 text-dangerRose" />}>Knowledge Traffic & Friction</CardTitle>
            <Badge variant="rose">Traffic Monitor</Badge>
          </CardHeader>
          <CardContent className="space-y-2">
            {skillTwin.length > 0 ? (
              skillTwin.slice(0, 4).map((sk) => (
                <div key={sk.skill_id} className="p-3 bg-background rounded-xl border border-cardBorder flex items-center justify-between text-xs">
                  <span className="font-bold text-textPrimary">{sk.skill_name}</span>
                  <Badge variant={sk.status === 'Completed' ? 'emerald' : sk.status === 'In Progress' ? 'amber' : 'rose'}>
                    {sk.status}
                  </Badge>
                </div>
              ))
            ) : (
              <div className="p-4 bg-background rounded-xl border border-cardBorder text-xs text-textMuted text-center">
                NO TRAFFIC DATA YET. Traffic updates as error patterns are recorded.
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Modals */}
      <FocusModeModal isOpen={isFocusOpen} onClose={() => setIsFocusOpen(false)} />
      <GPSRecalculatingModal isOpen={isRecalculatingOpen} onClose={() => setIsRecalculatingOpen(false)} />
    </div>
  );
}
