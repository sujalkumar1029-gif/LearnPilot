"use client";

import React, { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { Activity, AlertTriangle, ShieldCheck, Award } from 'lucide-react';
import { Badge } from '../ui/Badge';

export default function SkillTwinView() {
  const [twinData, setTwinData] = useState<any[]>([]);
  const [gaps, setGaps] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.getSkillTwin().catch(() => []),
      api.getConfidenceGaps().catch(() => [])
    ])
      .then(([twin, gapList]) => {
        setTwinData(twin);
        setGaps(gapList);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <div className="p-8 text-center text-textMuted font-mono">Loading Skill Twin & Bayesian Knowledge Tracing telemetry...</div>;
  }

  const hasData = twinData.length > 0 || gaps.length > 0;

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 animate-page-enter select-none">
      <div>
        <Badge variant="blue" pulse dot font-mono>Skill Twin & BKT Engine</Badge>
        <h1 className="text-3xl font-extrabold text-textPrimary mt-2">Pilot Credentials & Skill Twin</h1>
        <p className="text-textSecondary text-sm mt-1">
          Your Skill Twin represents your real-time probabilistic mastery vector derived via Bayesian Knowledge Tracing updates.
        </p>
      </div>

      {/* Confidence vs Actual Mastery Audit */}
      <div className="bg-card border border-cardBorder rounded-2xl p-6 shadow-large space-y-4 transition-colors duration-250">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-textPrimary flex items-center space-x-2">
            <Activity className="w-5 h-5 text-primaryAccent" />
            <span>Confidence vs Actual Mastery</span>
          </h3>
          <span className="text-xs text-textMuted font-mono">Telemetry Audit</span>
        </div>

        {gaps.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {gaps.map((item, idx) => {
              const isOver = item.confidence_gap > 0;
              return (
                <div key={idx} className={`bg-background p-5 rounded-xl border space-y-3 ${
                  isOver ? 'border-warningAmber/30' : 'border-successGreen/30'
                }`}>
                  <div className={`flex items-center justify-between ${isOver ? 'text-warningAmber' : 'text-successGreen'}`}>
                    <span className="flex items-center text-xs font-bold uppercase font-mono">
                      {isOver ? <AlertTriangle className="w-4 h-4 mr-1.5" /> : <ShieldCheck className="w-4 h-4 mr-1.5" />}
                      {item.status_warning || (isOver ? 'Overconfidence Check' : 'Underestimation Check')}
                    </span>
                    <span className="text-xs font-mono font-bold">Gap: {Math.round(item.confidence_gap * 100)}%</span>
                  </div>
                  <div className="text-sm font-semibold text-textPrimary">{item.skill_name}</div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="bg-surfaceElevated p-2.5 rounded-lg border border-cardBorder">
                      <div className="text-textMuted">Self Confidence</div>
                      <div className="text-base font-bold text-warningAmber">{Math.round(item.perceived_confidence * 100)}%</div>
                    </div>
                    <div className="bg-surfaceElevated p-2.5 rounded-lg border border-cardBorder">
                      <div className="text-textMuted">Actual Score</div>
                      <div className="text-base font-bold text-primaryAccent">{Math.round(item.actual_mastery * 100)}%</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-8 text-center bg-background rounded-xl border border-cardBorder space-y-2">
            <p className="text-xs text-textMuted font-mono">NOT ENOUGH DATA YET</p>
            <p className="text-xs text-textSecondary">
              Complete diagnostic assessments with perceived confidence ratings to unlock confidence vs mastery audit telemetry.
            </p>
          </div>
        )}
      </div>

      {/* Skill Twin Grid */}
      <div className="bg-card border border-cardBorder rounded-2xl p-6 shadow-large space-y-6 transition-colors duration-250">
        <h3 className="text-lg font-bold text-textPrimary">Skill Twin Vector Breakdown (BKT Engine State)</h3>

        {twinData.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {twinData.map((item) => {
              const masteryPct = Math.round((item.mastery_level || 0) * 100);
              return (
                <div key={item.skill_id} className="bg-background p-4 rounded-xl border border-cardBorder space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-bold text-textPrimary text-sm">{item.skill_name}</h4>
                      <span className={`inline-block mt-1 px-2 py-0.5 text-[10px] font-bold rounded-md uppercase font-mono ${
                        item.status === 'Completed' ? 'bg-successGreen/20 text-successGreen' :
                        item.status === 'In Progress' ? 'bg-primaryAccent/20 text-primaryAccent' : 'bg-warningAmber/20 text-warningAmber'
                      }`}>
                        {item.status}
                      </span>
                    </div>
                    <div className="text-right font-mono">
                      <span className="text-lg font-extrabold text-textPrimary">{masteryPct}%</span>
                      <div className="text-[10px] text-textMuted">Mastery</div>
                    </div>
                  </div>

                  <div className="w-full bg-surfaceElevated h-2 rounded-full overflow-hidden border border-cardBorder">
                    <div 
                      className={`h-full rounded-full ${masteryPct >= 70 ? 'bg-successGreen' : masteryPct >= 40 ? 'bg-primaryAccent' : 'bg-warningAmber'}`}
                      style={{ width: `${masteryPct}%` }}
                    />
                  </div>

                  <div className="grid grid-cols-4 gap-1 text-[10px] text-center pt-2 border-t border-cardBorder text-textMuted font-mono">
                    <div>P(K): <span className="text-textSecondary">{item.p_knowledge}</span></div>
                    <div>P(T): <span className="text-textSecondary">0.20</span></div>
                    <div>P(G): <span className="text-textSecondary">0.25</span></div>
                    <div>P(S): <span className="text-textSecondary">0.10</span></div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-12 text-center space-y-3 bg-background rounded-xl border border-cardBorder">
            <Award className="w-10 h-10 text-textMuted mx-auto" />
            <h4 className="text-sm font-bold text-textPrimary">Skill Twin: Collecting baseline data...</h4>
            <p className="text-xs text-textMuted max-w-sm mx-auto">
              Your Skill Twin will initialize and display your real-time probabilistic mastery vector as you complete learning activities and practice questions.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
