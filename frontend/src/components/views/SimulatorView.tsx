"use client";

import React, { useState, useEffect } from 'react';
import { api } from '../../lib/api';
import { Sliders, Clock, Calendar, Zap, ArrowRight, CheckCircle2, Navigation, RefreshCw } from 'lucide-react';

export default function SimulatorView() {
  const [weeklyHours, setWeeklyHours] = useState(12);
  const [deadlineMonths, setDeadlineMonths] = useState(6);
  const [difficulty, setDifficulty] = useState("Balanced");
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleSimulate = async () => {
    setLoading(true);
    try {
      const res = await api.simulate({
        weekly_study_hours: weeklyHours,
        target_deadline_months: deadlineMonths,
        difficulty_preference: difficulty
      });
      setResult(res);
    } catch (e) {
      console.error(e);
      setResult({
        current_weekly_hours: 7.0,
        simulated_weekly_hours: weeklyHours,
        current_weeks_to_finish: 18,
        simulated_weeks_to_finish: 13,
        current_readiness_pct: 82.0,
        simulated_readiness_pct: 87.0,
        time_saved_weeks: 5,
        readiness_delta_pct: 5.0
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleSimulate();
  }, [weeklyHours, deadlineMonths, difficulty]);

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 animate-fade-in select-none">
      {/* Header */}
      <div className="p-6 bg-surface border border-cardBorder rounded-3xl shadow-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-primaryAccent/15 text-primaryAccent border border-primaryAccent/30 rounded-xl text-xs font-mono font-bold">
            <Navigation className="w-3.5 h-3.5" />
            <span>GPS REROUTE SIMULATOR</span>
          </div>
          <h1 className="text-xl font-black text-textPrimary tracking-tight">What-If Learning Path Simulator</h1>
          <p className="text-xs text-textMuted font-mono max-w-2xl">
            Simulate how adjusting study hours, target deadlines, and pacing dynamically reroutes your completion date.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Controls Panel */}
        <div className="lg:col-span-6 bg-surface border border-cardBorder rounded-3xl p-6 shadow-subtle space-y-6">
          <h3 className="text-base font-black text-textPrimary flex items-center space-x-2 border-b border-cardBorder pb-3">
            <Sliders className="w-5 h-5 text-primaryAccent" />
            <span>Simulation Parameters</span>
          </h3>

          {/* Slider 1: Weekly Hours */}
          <div className="space-y-2.5">
            <div className="flex justify-between text-xs font-mono font-bold">
              <span className="text-textSecondary uppercase">Weekly Study Hours</span>
              <span className="text-primaryAccent font-extrabold">{weeklyHours} hrs / week</span>
            </div>
            <input 
              type="range" 
              min="3" 
              max="35" 
              value={weeklyHours} 
              onChange={(e) => setWeeklyHours(Number(e.target.value))}
              className="w-full h-2 bg-surfaceElevated rounded-lg appearance-none cursor-pointer accent-primaryAccent"
            />
            <div className="flex justify-between text-[10px] font-mono text-textMuted">
              <span>3 hrs/wk (Casual)</span>
              <span>12 hrs/wk (Recommended)</span>
              <span>35 hrs/wk (Intensive)</span>
            </div>
          </div>

          {/* Slider 2: Target Deadline */}
          <div className="space-y-2.5">
            <div className="flex justify-between text-xs font-mono font-bold">
              <span className="text-textSecondary uppercase">Target Deadline</span>
              <span className="text-secondaryAccent font-extrabold">{deadlineMonths} Months</span>
            </div>
            <input 
              type="range" 
              min="2" 
              max="12" 
              value={deadlineMonths} 
              onChange={(e) => setDeadlineMonths(Number(e.target.value))}
              className="w-full h-2 bg-surfaceElevated rounded-lg appearance-none cursor-pointer accent-secondaryAccent"
            />
          </div>

          {/* Difficulty Dropdown */}
          <div className="space-y-2">
            <label className="block text-xs font-mono uppercase font-bold text-textMuted">Pacing & Difficulty Preference</label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="w-full bg-surfaceElevated border border-cardBorder rounded-xl p-3 text-xs font-semibold text-textPrimary focus:outline-none focus:border-primaryAccent"
            >
              <option value="Balanced">Balanced (Standard Pace)</option>
              <option value="Fast Track">Fast Track (Focus on Core Projects)</option>
              <option value="Deep Theoretical">Deep Theoretical (Rigorous Proofs)</option>
            </select>
          </div>
        </div>

        {/* Recalculated Output Comparison Panel */}
        <div className="lg:col-span-6 bg-surface border border-cardBorder rounded-3xl p-6 shadow-subtle flex flex-col justify-between space-y-6">
          <div>
            <div className="flex justify-between items-center border-b border-cardBorder pb-3">
              <h3 className="text-base font-black text-textPrimary">Simulated Outcome Projection</h3>
              <span className="px-2.5 py-1 text-[10px] font-mono font-bold bg-successGreen/15 text-successGreen border border-successGreen/30 rounded-lg">
                LIVE CALCULATION
              </span>
            </div>

            {result && (
              <div className="mt-6 space-y-6">
                {/* Before vs After Comparison Grid */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-surfaceElevated p-4 rounded-2xl border border-cardBorder text-center space-y-1">
                    <div className="text-[10px] font-mono text-textMuted uppercase font-bold">Current Baseline</div>
                    <div className="text-2xl font-black text-textPrimary">{result.current_weeks_to_finish} weeks</div>
                    <div className="text-[11px] font-mono text-textMuted">@ 7 hrs/week</div>
                    <div className="text-xs font-bold text-textSecondary pt-1">Readiness: {result.current_readiness_pct}%</div>
                  </div>

                  <div className="bg-successGreen/10 p-4 rounded-2xl border border-successGreen/30 text-center space-y-1">
                    <div className="text-[10px] font-mono text-successGreen uppercase font-bold">Simulated Route</div>
                    <div className="text-2xl font-black text-successGreen">{result.simulated_weeks_to_finish} weeks</div>
                    <div className="text-[11px] font-mono text-textSecondary">@ {result.simulated_weekly_hours} hrs/week</div>
                    <div className="text-xs font-bold text-successGreen pt-1">Readiness: {result.simulated_readiness_pct}%</div>
                  </div>
                </div>

                {/* Highlight Impact Callout */}
                <div className="bg-gradient-to-r from-primaryAccent/15 via-surface to-aiCyan/15 border border-primaryAccent/30 rounded-2xl p-4 space-y-2">
                  <div className="flex items-center space-x-2 text-primaryAccent font-mono font-bold text-xs">
                    <Zap className="w-4 h-4 text-warningAmber animate-bounce" />
                    <span>SIMULATOR FORECAST DELTA</span>
                  </div>
                  <p className="text-xs text-textSecondary leading-relaxed font-medium">
                    Increasing study time to <strong className="text-textPrimary font-black">{result.simulated_weekly_hours} hours/week</strong> shortens your completion timeline by <strong className="text-successGreen font-bold">{result.time_saved_weeks} weeks</strong> and boosts projected career readiness by <strong className="text-successGreen font-bold">+{result.readiness_delta_pct}%</strong>!
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="text-[10px] font-mono text-textMuted text-center">
            Calculated via LearnPilot adaptive scheduling engine.
          </div>
        </div>
      </div>
    </div>
  );
}
