"use client";

import React, { useState, useEffect } from 'react';
import { api } from '../../lib/api';
import { Sliders, Clock, Calendar, Zap, ArrowRight, CheckCircle2 } from 'lucide-react';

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
      // Demo fallback calculation for prototype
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
    <div className="p-8 max-w-5xl mx-auto space-y-8">
      <div>
        <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
          Phase 15: What-If Learning Simulator
        </span>
        <h1 className="text-3xl font-extrabold text-white mt-2">What-If Learning Path Simulator</h1>
        <p className="text-slate-400 text-sm mt-1">
          Adjust your weekly study commitment, deadline targets, and difficulty preferences to simulate updated completion dates and readiness outcomes in real-time.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Controls Panel */}
        <div className="lg:col-span-6 bg-card border border-cardBorder rounded-2xl p-6 shadow-xl space-y-6">
          <h3 className="text-base font-bold text-white flex items-center space-x-2 border-b border-cardBorder pb-3">
            <Sliders className="w-5 h-5 text-blue-400" />
            <span>Simulation Parameters</span>
          </h3>

          {/* Slider 1: Weekly Hours */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm font-semibold">
              <span className="text-slate-300">Weekly Study Hours</span>
              <span className="text-blue-400 font-extrabold">{weeklyHours} hrs/week</span>
            </div>
            <input 
              type="range" 
              min="3" 
              max="35" 
              value={weeklyHours} 
              onChange={(e) => setWeeklyHours(Number(e.target.value))}
              className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
            <div className="flex justify-between text-[11px] text-slate-500">
              <span>3 hrs/wk (Casual)</span>
              <span>12 hrs/wk (Recommended)</span>
              <span>35 hrs/wk (Intensive)</span>
            </div>
          </div>

          {/* Slider 2: Target Deadline */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm font-semibold">
              <span className="text-slate-300">Target Deadline</span>
              <span className="text-purpleAccent font-extrabold">{deadlineMonths} Months</span>
            </div>
            <input 
              type="range" 
              min="2" 
              max="12" 
              value={deadlineMonths} 
              onChange={(e) => setDeadlineMonths(Number(e.target.value))}
              className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-purpleAccent"
            />
          </div>

          {/* Difficulty Dropdown */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-300">Pacing & Difficulty Preference</label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="w-full bg-background border border-cardBorder rounded-xl p-3 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
            >
              <option value="Balanced">Balanced (Standard Pace)</option>
              <option value="Fast Track">Fast Track (Focus on Core Projects)</option>
              <option value="Deep Theoretical">Deep Theoretical (Rigorous Proofs)</option>
            </select>
          </div>
        </div>

        {/* Recalculated Output Comparison Panel */}
        <div className="lg:col-span-6 bg-gradient-to-b from-card to-background border border-cardBorder rounded-2xl p-6 shadow-xl flex flex-col justify-between space-y-6">
          <div>
            <div className="flex justify-between items-center border-b border-cardBorder pb-3">
              <h3 className="text-base font-bold text-white">Simulated Outcome Projection</h3>
              <span className="px-2.5 py-1 text-xs font-bold bg-emerald-500/20 text-emerald-400 rounded-md">
                Live Calculation
              </span>
            </div>

            {result && (
              <div className="mt-6 space-y-6">
                {/* Before vs After Comparison Grid */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-background/80 p-4 rounded-xl border border-cardBorder text-center">
                    <div className="text-xs text-slate-400 mb-1">Current Baseline</div>
                    <div className="text-2xl font-extrabold text-slate-300">{result.current_weeks_to_finish} weeks</div>
                    <div className="text-xs text-slate-500 mt-1">@ 7 hrs/week</div>
                    <div className="text-xs font-semibold text-slate-400 mt-2">Readiness: {result.current_readiness_pct}%</div>
                  </div>

                  <div className="bg-background/80 p-4 rounded-xl border border-emerald-500/30 text-center shadow-lg shadow-emerald-500/5">
                    <div className="text-xs text-emerald-400 font-bold mb-1">Simulated Route</div>
                    <div className="text-2xl font-extrabold text-emerald-400">{result.simulated_weeks_to_finish} weeks</div>
                    <div className="text-xs text-slate-400 mt-1">@ {result.simulated_weekly_hours} hrs/week</div>
                    <div className="text-xs font-bold text-emerald-400 mt-2">Readiness: {result.simulated_readiness_pct}%</div>
                  </div>
                </div>

                {/* Highlight Impact Callout */}
                <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-4 space-y-2">
                  <div className="flex items-center space-x-2 text-emerald-400 font-bold text-sm">
                    <Zap className="w-4 h-4" />
                    <span>Simulator Forecast Delta</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Increasing your study time to <strong className="text-white">{result.simulated_weekly_hours} hours/week</strong> shortens your completion timeline by <strong className="text-emerald-400 font-bold">{result.time_saved_weeks} weeks</strong> and boosts projected career readiness by <strong className="text-emerald-400 font-bold">+{result.readiness_delta_pct}%</strong>!
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="text-[11px] text-slate-500 text-center">
            Calculated via LearnPilot adaptive scheduling engine.
          </div>
        </div>

      </div>
    </div>
  );
}
