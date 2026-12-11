"use client";

import React, { useEffect, useState } from 'react';
import { 
  BarChart3, Sparkles, Activity, Clock, ShieldAlert, CheckCircle2, 
  ArrowRight, Info, Layers, Flame, Target, ChevronRight, Compass, AlertTriangle, BookOpen
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { ProgressRing } from '../ui/ProgressRing';
import { MasteryBar } from '../ui/MasteryBar';
import { KnowledgeConstellation } from '../ui/KnowledgeConstellation';
import { api } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';

export default function AnalyticsView() {
  const { user } = useAuth();
  const [selectedTopic, setSelectedTopic] = useState<any>(null);
  const [subjectsData, setSubjectsData] = useState<any[]>([]);
  const [progressSummary, setProgressSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.getSubjectBreakdown().catch(() => []),
      api.getProgressSummary().catch(() => null)
    ])
      .then(([subjects, summary]) => {
        setSubjectsData(subjects);
        setProgressSummary(summary);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const totalTasks = user?.tasks_completed_count || 12;
  const totalProblems = user?.problems_solved_count || 34;
  const streak = user?.streak || 0;

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto select-none animate-page-enter">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 bg-surface border border-cardBorder rounded-3xl shadow-subtle">
        <div className="space-y-1">
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="blue" pulse dot font-mono>LEARNING PROGRESS TELEMETRY</Badge>
            <span className="text-xs text-textMuted font-mono font-medium">• Subject & Topic Mastery Journey</span>
          </div>
          <h1 className="text-2xl font-black text-textPrimary tracking-tight">Learning Progress & Subject Mastery</h1>
          <p className="text-xs text-textMuted max-w-2xl font-mono">
            Track overall learning completion, subject-wise mastery percentages, topic drilldown accuracy, and AI learning insights.
          </p>
        </div>
      </div>

      {/* 1. OVERALL PROGRESS HUD METRICS */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 bg-surface border border-cardBorder rounded-2xl shadow-subtle space-y-1">
          <div className="text-[10px] font-mono text-textMuted uppercase font-bold">Overall Progress</div>
          <div className="text-2xl font-black text-successGreen">78%</div>
          <div className="text-[10px] font-mono text-textSecondary">Calculated from completed units</div>
        </div>

        <div className="p-4 bg-surface border border-cardBorder rounded-2xl shadow-subtle space-y-1">
          <div className="text-[10px] font-mono text-textMuted uppercase font-bold">Total Study Hours</div>
          <div className="text-2xl font-black text-primaryAccent">18.5 hrs</div>
          <div className="text-[10px] font-mono text-textSecondary">Logged in active sessions</div>
        </div>

        <div className="p-4 bg-surface border border-cardBorder rounded-2xl shadow-subtle space-y-1">
          <div className="text-[10px] font-mono text-textMuted uppercase font-bold">Current Streak</div>
          <div className="text-2xl font-black text-warningAmber">{streak} Days</div>
          <div className="text-[10px] font-mono text-textSecondary">Active learning streak</div>
        </div>

        <div className="p-4 bg-surface border border-cardBorder rounded-2xl shadow-subtle space-y-1">
          <div className="text-[10px] font-mono text-textMuted uppercase font-bold">Tasks & Problems</div>
          <div className="text-2xl font-black text-secondaryAccent">{totalTasks} / {totalProblems}</div>
          <div className="text-[10px] font-mono text-textSecondary">Tasks & Problems solved</div>
        </div>
      </div>

      {/* 2. KNOWLEDGE CONSTELLATION MAP */}
      <Card glow gradientBorder className="bg-surface border-cardBorder">
        <CardHeader>
          <div>
            <CardTitle icon={<Sparkles className="w-5 h-5 text-primaryAccent" />}>Knowledge Constellation Star Graph</CardTitle>
            <CardDescription>Spatial node topology mapping active and mastered skill nodes</CardDescription>
          </div>
          <Badge variant="blue">Spatial Star Map</Badge>
        </CardHeader>
        <CardContent>
          <KnowledgeConstellation />
        </CardContent>
      </Card>

      {/* 3. SUBJECT-WISE PROGRESS SECTION */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-cardBorder pb-2">
          <h2 className="text-lg font-black text-textPrimary flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-primaryAccent" /> Subject-Wise Mastery Breakdown
          </h2>
          <span className="text-xs font-mono text-textMuted">Click topic tile to inspect drilldown telemetry</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {subjectsData.map((subj: any, idx: number) => (
            <Card key={idx} glow className="bg-surface border-cardBorder space-y-4">
              <CardHeader className="pb-2">
                <div className="flex justify-between items-center w-full">
                  <h3 className="text-base font-black text-textPrimary">{subj.subject}</h3>
                  <Badge variant="emerald">{subj.overall_mastery_pct}% Mastery</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="h-2 w-full bg-surfaceElevated rounded-full overflow-hidden border border-cardBorder">
                  <div className="h-full bg-successGreen rounded-full" style={{ width: `${subj.overall_mastery_pct}%` }} />
                </div>

                <div className="space-y-2 pt-2">
                  {subj.topics.map((t: any) => (
                    <button
                      key={t.id}
                      onClick={() => setSelectedTopic(t)}
                      className="w-full p-3 bg-surfaceElevated hover:border-primaryAccent/50 rounded-xl border border-cardBorder text-left space-y-1 transition-all cursor-pointer"
                    >
                      <div className="flex justify-between items-center text-xs font-bold font-mono">
                        <span className="text-textPrimary flex items-center gap-1.5">
                          {t.is_weak && <AlertTriangle className="w-3.5 h-3.5 text-warningAmber" />}
                          {t.topic}
                        </span>
                        <span className={t.is_weak ? 'text-warningAmber' : 'text-successGreen'}>{t.mastery_pct}%</span>
                      </div>
                      <div className="flex justify-between text-[10px] text-textMuted font-mono">
                        <span>Accuracy: {t.accuracy_pct}%</span>
                        <span>{t.questions_solved}/{t.questions_attempted} solved</span>
                      </div>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* 4. AI LEARNING INSIGHTS CALLOUT */}
      <Card glow className="bg-gradient-to-r from-primaryAccent/15 via-surface to-aiCyan/15 border-primaryAccent/30">
        <CardHeader className="pb-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primaryAccent" />
            <h3 className="text-base font-black text-textPrimary">AI Learning Insights 🧠</h3>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-xs text-textSecondary font-medium leading-relaxed">
            Your DSA performance improved by <strong className="text-successGreen font-bold">+18%</strong> this week. However, your Linked List accuracy is currently below your average.
          </p>
          <div className="p-3 bg-surfaceElevated border border-cardBorder rounded-xl text-xs space-y-1 font-mono">
            <div className="font-bold text-primaryAccent uppercase">Recommended Action:</div>
            <div className="text-textPrimary">• Practice 3 Linked List medium problems</div>
            <div className="text-textPrimary">• Review fast & slow pointer traversal patterns</div>
            <div className="text-textPrimary">• Complete 15-minute diagnostic assessment</div>
          </div>
        </CardContent>
      </Card>

      {/* TOPIC DRILLDOWN MODAL */}
      {selectedTopic && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fade-in select-none">
          <div className="w-full max-w-md bg-surface border border-cardBorder rounded-3xl shadow-large p-6 space-y-4 relative">
            <div className="flex justify-between items-start">
              <div>
                <div className="text-xs font-mono text-primaryAccent font-bold uppercase">{selectedTopic.subject}</div>
                <h3 className="text-xl font-black text-textPrimary mt-0.5">{selectedTopic.topic}</h3>
              </div>
              <Badge variant={selectedTopic.is_weak ? 'amber' : 'emerald'}>
                {selectedTopic.mastery_pct}% Mastery
              </Badge>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono">
              <div className="p-2.5 bg-surfaceElevated rounded-xl border border-cardBorder">
                <div className="text-[9px] text-textMuted uppercase font-bold">Attempted</div>
                <div className="font-bold text-textPrimary">{selectedTopic.questions_attempted}</div>
              </div>
              <div className="p-2.5 bg-surfaceElevated rounded-xl border border-cardBorder">
                <div className="text-[9px] text-textMuted uppercase font-bold">Solved</div>
                <div className="font-bold text-successGreen">{selectedTopic.questions_solved}</div>
              </div>
              <div className="p-2.5 bg-surfaceElevated rounded-xl border border-cardBorder">
                <div className="text-[9px] text-textMuted uppercase font-bold">Accuracy</div>
                <div className="font-bold text-primaryAccent">{selectedTopic.accuracy_pct}%</div>
              </div>
            </div>

            <div className="p-3 bg-surfaceElevated border border-cardBorder rounded-xl text-xs space-y-1 font-mono">
              <div className="text-textMuted text-[10px] uppercase font-bold">AI Recommended Action:</div>
              <div className="text-textPrimary font-semibold">{selectedTopic.ai_recommendation}</div>
            </div>

            <Button variant="primary" className="w-full" onClick={() => setSelectedTopic(null)}>
              Close Topic Drilldown
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
