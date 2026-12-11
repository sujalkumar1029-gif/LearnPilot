"use client";

import React, { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { Award, CheckCircle2, ShieldCheck, FileText, Code2, Briefcase, Play } from 'lucide-react';
import { Badge } from '../ui/Badge';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../ui/Button';

interface CareerReadinessViewProps {
  onNavigate?: (tab: string) => void;
}

export default function CareerReadinessView({ onNavigate }: CareerReadinessViewProps) {
  const { user } = useAuth();
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getProgressSummary()
      .then(res => {
        setSummary(res);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <div className="p-8 text-center text-textMuted font-mono">Evaluating Outcome & Career Readiness telemetry...</div>;
  }

  const hasBaseline = summary?.has_baseline ?? false;
  const targetRole = user?.destination || user?.target_role || summary?.target_role || "AI / ML Engineer";
  const outcomePct = summary?.outcome_readiness_pct || 0;
  const breakdown = summary?.readiness_breakdown || {
    skill_mastery_pct: 0,
    assessment_pct: 0,
    project_evidence_pct: 0,
    consistency_pct: 0,
    prerequisites_pct: 0,
    interview_readiness_pct: 0
  };

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8 animate-page-enter select-none">
      <div>
        <Badge variant="emerald" pulse dot font-mono>Mission Control Career Readiness</Badge>
        <h1 className="text-3xl font-extrabold text-textPrimary mt-2">Target Career Readiness Index</h1>
        <p className="text-textSecondary text-sm mt-1">
          LearnPilot calculates career readiness using real multi-dimensional telemetry (Skill mastery, assessment scores, project evidence, consistency, and interview readiness).
        </p>
      </div>

      {/* Main Readiness Gauge Hero Card */}
      <div className="bg-card border border-cardBorder rounded-2xl p-8 shadow-large flex flex-col md:flex-row justify-between items-center gap-6 transition-colors duration-250">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-primaryAccent mb-1 font-mono">Target Career Goal</div>
          <h2 className="text-2xl font-extrabold text-textPrimary uppercase">{targetRole}</h2>
          <p className="text-xs text-textSecondary mt-1 max-w-md">
            {summary?.disclaimer || "Internal readiness model estimate based on multi-factor telemetry. Not a guarantee of employment."}
          </p>
        </div>

        <div className="flex flex-col items-center space-y-2">
          {hasBaseline ? (
            <div className="text-center font-mono">
              <div className="text-5xl font-black text-successGreen">{outcomePct}%</div>
              <div className="text-xs font-bold text-textMuted uppercase tracking-wider mt-1">Overall Readiness</div>
            </div>
          ) : (
            <div className="text-center space-y-3 font-mono">
              <div className="text-xl font-bold text-warningAmber uppercase">Not Assessed Yet</div>
              <p className="text-xs text-textMuted max-w-xs">Complete baseline assessment to unlock career readiness.</p>
              {onNavigate && (
                <Button variant="primary" size="sm" onClick={() => onNavigate('assessment')} rightIcon={<Play className="w-4 h-4" />}>
                  START ASSESSMENT
                </Button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* 6-Factor Telemetry Breakdown Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        <div className="bg-card border border-cardBorder p-5 rounded-2xl space-y-3 shadow-subtle">
          <div className="flex justify-between items-center text-xs text-textSecondary font-mono">
            <span className="flex items-center font-bold text-textPrimary"><Code2 className="w-4 h-4 mr-1.5 text-primaryAccent" /> Technical Mastery</span>
            <span className="font-extrabold text-primaryAccent text-sm">{breakdown.skill_mastery_pct}%</span>
          </div>
          <div className="w-full bg-background h-2 rounded-full overflow-hidden border border-cardBorder">
            <div className="bg-primaryAccent h-full rounded-full" style={{ width: `${breakdown.skill_mastery_pct}%` }}></div>
          </div>
          <p className="text-[11px] text-textMuted">Evaluated over active skill domains.</p>
        </div>

        <div className="bg-card border border-cardBorder p-5 rounded-2xl space-y-3 shadow-subtle">
          <div className="flex justify-between items-center text-xs text-textSecondary font-mono">
            <span className="flex items-center font-bold text-textPrimary"><FileText className="w-4 h-4 mr-1.5 text-secondaryAccent" /> Diagnostic Performance</span>
            <span className="font-extrabold text-secondaryAccent text-sm">{breakdown.assessment_pct}%</span>
          </div>
          <div className="w-full bg-background h-2 rounded-full overflow-hidden border border-cardBorder">
            <div className="bg-secondaryAccent h-full rounded-full" style={{ width: `${breakdown.assessment_pct}%` }}></div>
          </div>
          <p className="text-[11px] text-textMuted">Verified through diagnostic assessments.</p>
        </div>

        <div className="bg-card border border-cardBorder p-5 rounded-2xl space-y-3 shadow-subtle">
          <div className="flex justify-between items-center text-xs text-textSecondary font-mono">
            <span className="flex items-center font-bold text-textPrimary"><Briefcase className="w-4 h-4 mr-1.5 text-successGreen" /> Project Evidence</span>
            <span className="font-extrabold text-successGreen text-sm">{breakdown.project_evidence_pct}%</span>
          </div>
          <div className="w-full bg-background h-2 rounded-full overflow-hidden border border-cardBorder">
            <div className="bg-successGreen h-full rounded-full" style={{ width: `${breakdown.project_evidence_pct}%` }}></div>
          </div>
          <p className="text-[11px] text-textMuted">Evaluated from completed portfolio projects.</p>
        </div>

        <div className="bg-card border border-cardBorder p-5 rounded-2xl space-y-3 shadow-subtle">
          <div className="flex justify-between items-center text-xs text-textSecondary font-mono">
            <span className="flex items-center font-bold text-textPrimary"><CheckCircle2 className="w-4 h-4 mr-1.5 text-aiCyan" /> Consistency Score</span>
            <span className="font-extrabold text-aiCyan text-sm">{breakdown.consistency_pct}%</span>
          </div>
          <div className="w-full bg-background h-2 rounded-full overflow-hidden border border-cardBorder">
            <div className="bg-aiCyan h-full rounded-full" style={{ width: `${breakdown.consistency_pct}%` }}></div>
          </div>
          <p className="text-[11px] text-textMuted">Daily learning session activity streak.</p>
        </div>

        <div className="bg-card border border-cardBorder p-5 rounded-2xl space-y-3 shadow-subtle">
          <div className="flex justify-between items-center text-xs text-textSecondary font-mono">
            <span className="flex items-center font-bold text-textPrimary"><ShieldCheck className="w-4 h-4 mr-1.5 text-successGreen" /> Prerequisites Completion</span>
            <span className="font-extrabold text-successGreen text-sm">{breakdown.prerequisites_pct}%</span>
          </div>
          <div className="w-full bg-background h-2 rounded-full overflow-hidden border border-cardBorder">
            <div className="bg-successGreen h-full rounded-full" style={{ width: `${breakdown.prerequisites_pct}%` }}></div>
          </div>
          <p className="text-[11px] text-textMuted">Topological prerequisite completion.</p>
        </div>

        <div className="bg-card border border-cardBorder p-5 rounded-2xl space-y-3 shadow-subtle">
          <div className="flex justify-between items-center text-xs text-textSecondary font-mono">
            <span className="flex items-center font-bold text-textPrimary"><Award className="w-4 h-4 mr-1.5 text-warningAmber" /> Interview Readiness</span>
            <span className="font-extrabold text-warningAmber text-sm">{breakdown.interview_readiness_pct}%</span>
          </div>
          <div className="w-full bg-background h-2 rounded-full overflow-hidden border border-cardBorder">
            <div className="bg-warningAmber h-full rounded-full" style={{ width: `${breakdown.interview_readiness_pct}%` }}></div>
          </div>
          <p className="text-[11px] text-textMuted">Conceptual Q&A interview competency.</p>
        </div>

      </div>
    </div>
  );
}
