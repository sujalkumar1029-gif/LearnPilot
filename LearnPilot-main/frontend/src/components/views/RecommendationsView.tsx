"use client";

import React, { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { Sparkles, ExternalLink, Clock, CheckCircle2, HelpCircle } from 'lucide-react';

export default function RecommendationsView() {
  const [recs, setRecs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getRecommendations()
      .then(res => {
        setRecs(res);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <div className="p-8 text-center text-slate-400">Computing 6-Factor Hybrid Resource Recommendations...</div>;
  }

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      <div>
        <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
          Phases 11 & 12: Hybrid & Explainable Recommendations
        </span>
        <h1 className="text-3xl font-extrabold text-white mt-2">Explainable Resource Recommendations</h1>
        <p className="text-slate-400 text-sm mt-1">
          Every recommendation is scored using a 6-factor formula (30% Relevance, 20% Skill Gap, 15% Prerequisite Match, 15% Difficulty, 10% Time, 10% Preferences) with explicit rationale explaining why it was chosen or skipped.
        </p>
      </div>

      <div className="space-y-6">
        {recs.map((item) => {
          const res = item.resource;
          const scorePct = Math.round(item.recommendation_score * 100);

          return (
            <div key={item.id} className="bg-card border border-cardBorder rounded-2xl p-6 shadow-xl space-y-4">
              <div className="flex flex-wrap justify-between items-start gap-4 border-b border-cardBorder pb-4">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="px-2 py-0.5 text-[10px] font-bold uppercase bg-blue-500/20 text-blue-400 rounded-md">
                      {res?.type || "Course"}
                    </span>
                    <span className="text-xs font-semibold text-slate-400">Covered Skill: <strong className="text-white">{item.skill_covered}</strong></span>
                  </div>
                  <h3 className="text-xl font-bold text-white mt-1">{res?.title}</h3>
                </div>

                <div className="flex items-center space-x-4">
                  <div className="text-right">
                    <div className="text-2xl font-extrabold text-emerald-400">{scorePct}%</div>
                    <div className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">Compatibility Score</div>
                  </div>

                  <a
                    href={res?.url}
                    target="_blank"
                    rel="noreferrer"
                    className="p-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl transition shadow-lg shadow-blue-600/30"
                  >
                    <ExternalLink className="w-5 h-5" />
                  </a>
                </div>
              </div>

              {/* Explainable Reasoning Section (Phase 12) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-background/80 p-4 rounded-xl border border-emerald-500/30 space-y-1.5">
                  <div className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center">
                    <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> WHY THIS?
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {item.why_reason}
                  </p>
                </div>

                <div className="bg-background/80 p-4 rounded-xl border border-cardBorder space-y-1.5">
                  <div className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center">
                    <HelpCircle className="w-3.5 h-3.5 mr-1 text-slate-500" /> WHY NOT ADVANCED ALTERNATIVES?
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {item.why_not_reason}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
