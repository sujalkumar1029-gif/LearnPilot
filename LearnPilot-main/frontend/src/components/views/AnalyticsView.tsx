"use client";

import React, { useEffect, useState } from 'react';
import { 
  BarChart3, Sparkles, Activity, Clock, ShieldAlert, CheckCircle2, 
  ArrowRight, Info, Layers, Flame, Target, ChevronRight, Compass
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { ProgressRing } from '../ui/ProgressRing';
import { MasteryBar } from '../ui/MasteryBar';
import { KnowledgeConstellation } from '../ui/KnowledgeConstellation';
import { api } from '../../lib/api';

export default function AnalyticsView() {
  const [selectedSkill, setSelectedSkill] = useState<any>(null);
  const [twinData, setTwinData] = useState<any[]>([]);
  const [progressSummary, setProgressSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.getSkillTwin().catch(() => []),
      api.getProgressSummary().catch(() => null)
    ])
      .then(([twin, summary]) => {
        setTwinData(twin);
        setProgressSummary(summary);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const hasData = twinData.length > 0;
  const avgMastery = hasData 
    ? Math.round((twinData.reduce((acc, item) => acc + (item.mastery_level || 0), 0) / twinData.length) * 100) 
    : 0;

  const totalLearningScore = hasData ? Math.round(avgMastery * 10) : 0;

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto select-none animate-page-enter">
      {/* Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 bg-surface border border-cardBorder rounded-3xl shadow-subtle">
        <div className="space-y-1">
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="blue" pulse dot>Knowledge Telemetry Core</Badge>
            <span className="text-xs text-textMuted font-mono font-medium">• Explainable 0-1000 Index</span>
          </div>
          <h1 className="text-2xl font-black text-textPrimary tracking-tight">Knowledge Constellation & Analytics</h1>
          <p className="text-xs text-textMuted max-w-2xl font-mono">
            Spatial star-graph node layout mapping mastered, active, and weak skills across your knowledge structure.
          </p>
        </div>
      </div>

      {/* 1. KNOWLEDGE CONSTELLATION STAR GRAPH */}
      <Card glow gradientBorder className="bg-surface border-cardBorder">
        <CardHeader>
          <div>
            <CardTitle icon={<Sparkles className="w-5 h-5 text-primaryAccent" />}>Knowledge Constellation</CardTitle>
            <CardDescription>Click any star node to view telemetry & BKT calculated mastery score</CardDescription>
          </div>
          <Badge variant="blue">Spatial Star Map</Badge>
        </CardHeader>
        <CardContent>
          <KnowledgeConstellation />
        </CardContent>
      </Card>

      {/* Top Row: Learning Score & Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Learning Score Card */}
        <Card glow gradientBorder className="lg:col-span-1 text-center py-6 flex flex-col justify-between bg-surface border-cardBorder">
          <div>
            <Badge variant={hasData ? "emerald" : "slate"} className="mb-2">Explainable Score</Badge>
            <h3 className="text-xs font-mono font-bold text-textMuted uppercase">LearnPilot Learning Score</h3>
            <div className="my-4 flex justify-center">
              <ProgressRing progress={totalLearningScore / 10} size={140} strokeWidth={12} label="Score / 1000" color={hasData ? "#10b981" : "#64748b"} />
            </div>
            <div className="text-3xl font-black text-textPrimary">
              {hasData ? totalLearningScore : 'Not Assessed'} <span className="text-xs text-textMuted font-normal">/ 1000</span>
            </div>
            <p className="text-xs text-successGreen font-bold mt-1">
              {hasData ? 'Active Telemetry Stream' : 'Complete baseline assessment to unlock score'}
            </p>
          </div>
        </Card>

        {/* Breakdown List */}
        <Card className="lg:col-span-2 space-y-4 bg-surface border-cardBorder">
          <CardHeader>
            <CardTitle icon={<BarChart3 className="w-5 h-5 text-primaryAccent" />}>Learning Score Factor Breakdown</CardTitle>
            <CardDescription>Telemetry factors computed from real activity</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3.5">
            {hasData ? (
              twinData.map((item, idx) => {
                const pct = Math.round((item.mastery_level || 0) * 100);
                return (
                  <div key={idx} className="space-y-1">
                    <div className="flex justify-between text-xs font-bold font-mono">
                      <span className="text-textPrimary">{item.skill_name}</span>
                      <span className="text-primaryAccent">{pct}% Mastery</span>
                    </div>
                    <MasteryBar label="" percentage={pct} color={pct >= 70 ? 'emerald' : 'amber'} showValue={false} />
                  </div>
                );
              })
            ) : (
              <div className="p-8 text-center text-xs text-textMuted font-mono">
                Collecting baseline telemetry... Complete practice sessions to generate skill breakdown.
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Skill Heatmap Grid */}
      <Card glow className="bg-surface border-cardBorder">
        <CardHeader>
          <div>
            <CardTitle icon={<Activity className="w-5 h-5 text-successGreen" />}>Interactive Skill Heatmap Grid</CardTitle>
            <CardDescription>Click any skill node to inspect BKT mastery details</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {hasData ? (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {twinData.map((sk) => {
                const pct = Math.round((sk.mastery_level || 0) * 100);
                const isEmerald = pct >= 70;
                return (
                  <button
                    key={sk.skill_id}
                    onClick={() => setSelectedSkill(sk)}
                    className={`p-4 rounded-2xl border text-left transition-all hover:scale-[1.02] cursor-pointer ${
                      isEmerald
                        ? 'bg-successGreen/15 border-successGreen/40 text-successGreen'
                        : 'bg-warningAmber/15 border-warningAmber/40 text-warningAmber'
                    }`}
                  >
                    <div className="text-xs font-bold truncate">{sk.skill_name}</div>
                    <div className="text-lg font-black mt-1">{pct}%</div>
                    <div className="text-[10px] font-mono opacity-80 mt-0.5">{sk.status}</div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="p-8 text-center text-xs text-textMuted font-mono">
              NO HEATMAP DATA YET. Start learning sessions to populate your skill heatmap.
            </div>
          )}

          {/* Skill Detail Drawer */}
          {selectedSkill && (
            <div className="p-4 bg-surfaceElevated border border-cardBorder rounded-2xl space-y-3 animate-fade-in mt-4">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-bold text-textPrimary">{selectedSkill.skill_name} Deep Analysis</h4>
                  <Badge variant="emerald">
                    {Math.round((selectedSkill.mastery_level || 0) * 100)}% Mastery
                  </Badge>
                </div>
                <Button variant="ghost" size="sm" onClick={() => setSelectedSkill(null)}>Close</Button>
              </div>
              <p className="text-xs text-textSecondary font-mono">
                P(Knowledge): {selectedSkill.p_knowledge} • Status: {selectedSkill.status}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
