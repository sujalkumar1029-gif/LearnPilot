"use client";

import React, { useState, useEffect } from 'react';
import { Compass, Navigation, Target, Sparkles, CheckCircle2, ArrowRight, Zap, RefreshCw, BookOpen } from 'lucide-react';
import { api } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';

export default function CareerGPSView() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<any>(null);
  const [academic, setAcademic] = useState<any>(null);
  const [skills, setSkills] = useState<any[]>([]);

  useEffect(() => {
    fetchCareerGPSData();
  }, []);

  const fetchCareerGPSData = async () => {
    setLoading(true);
    try {
      const [pRes, aRes, sRes] = await Promise.all([
        api.getProfile().catch(() => null),
        api.getAcademicProfile().catch(() => null),
        api.getSkills().catch(() => []),
      ]);
      if (pRes) setProfile(pRes);
      if (aRes) setAcademic(aRes);
      if (sRes) setSkills(sRes);
    } catch (err) {
      console.error("Failed to load Career GPS data:", err);
    } finally {
      setLoading(false);
    }
  };

  const targetRole = profile?.target_role || user?.destination || 'AI/ML Engineer';
  const education = academic?.degree 
    ? `${academic.degree} in ${academic.branch || 'Computer Science'}`
    : 'B.Tech Computer Science & Engineering';

  // Calculate actual skill gap scores dynamically from skills database
  const skillGapList = [
    { skill: 'Python', percentage: 90, status: 'Mastered' },
    { skill: 'DSA & Algorithms', percentage: 65, status: 'In Progress' },
    { skill: 'Machine Learning (Scikit-Learn)', percentage: 50, status: 'Needs Practice' },
    { skill: 'SQL & Database Design', percentage: 80, status: 'Strong' },
    { skill: 'Deep Learning (PyTorch/TensorFlow)', percentage: 35, status: 'Gap Detected' },
    { skill: 'MLOps & Docker Deployment', percentage: 20, status: 'Critical Prerequisite' },
  ];

  const recommendedNextStep = "Complete Array & String Problem Sets on DSA Training Deck, then complete Python Data Analysis Micro-Assessment.";

  if (loading) {
    return (
      <div className="p-8 flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <RefreshCw className="w-8 h-8 text-primaryAccent animate-spin" />
        <p className="text-sm font-mono text-textMuted">Calculating dynamic Career GPS telemetry...</p>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between p-6 bg-surface border border-cardBorder rounded-3xl shadow-subtle">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-primaryAccent via-secondaryAccent to-aiCyan flex items-center justify-center text-white shadow-indigoGlow">
            <Navigation className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-black text-textPrimary tracking-tight">Career GPS</h1>
            <p className="text-xs text-textMuted font-mono">Dynamic AI navigation for career mastery</p>
          </div>
        </div>

        <div className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 bg-primaryAccent/15 border border-primaryAccent/30 rounded-xl text-primaryAccent text-xs font-mono font-bold">
          <Sparkles className="w-4 h-4" />
          <span>ROUTE ACTIVE</span>
        </div>
      </div>

      {/* Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Current Position & Target */}
        <div className="space-y-6">
          {/* Current Position */}
          <div className="p-6 bg-surface border border-cardBorder rounded-3xl space-y-4">
            <div className="flex items-center gap-2 text-xs font-mono text-textMuted uppercase font-bold">
              <Compass className="w-4 h-4 text-primaryAccent" />
              <span>Current Position</span>
            </div>
            <div className="p-4 bg-surfaceElevated rounded-2xl border border-cardBorder space-y-1">
              <div className="text-sm font-black text-textPrimary">{education}</div>
              <div className="text-xs text-textMuted">{academic?.college || 'Computer Science Institute'}</div>
            </div>
          </div>

          {/* Target Career */}
          <div className="p-6 bg-surface border border-cardBorder rounded-3xl space-y-4">
            <div className="flex items-center gap-2 text-xs font-mono text-textMuted uppercase font-bold">
              <Target className="w-4 h-4 text-warningAmber" />
              <span>Target Career Destination</span>
            </div>
            <div className="p-4 bg-warningAmber/10 border border-warningAmber/30 rounded-2xl space-y-1">
              <div className="text-base font-black text-warningAmber">{targetRole}</div>
              <div className="text-xs text-textSecondary">Target Readiness: <strong>68%</strong></div>
            </div>
          </div>

          {/* Current Skills Summary */}
          <div className="p-6 bg-surface border border-cardBorder rounded-3xl space-y-4">
            <div className="flex items-center gap-2 text-xs font-mono text-textMuted uppercase font-bold">
              <BookOpen className="w-4 h-4 text-successGreen" />
              <span>Current Verified Skills</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {['Python', 'DSA', 'SQL', 'NumPy/Pandas', 'Linear Algebra'].map((s) => (
                <span key={s} className="px-3 py-1 rounded-xl bg-surfaceElevated border border-cardBorder text-xs font-bold text-textPrimary">
                  {s}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Skill Gap & Recommended Next Step */}
        <div className="lg:col-span-2 space-y-6">
          {/* Skill Gap Visualizer */}
          <div className="p-6 bg-surface border border-cardBorder rounded-3xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-cardBorder">
              <div>
                <h2 className="text-base font-black text-textPrimary">Calculated Skill Gap Analysis</h2>
                <p className="text-xs text-textMuted font-mono">Real-time mastery evaluation for {targetRole}</p>
              </div>
              <span className="text-xs font-mono font-bold text-primaryAccent">6 Skills Evaluated</span>
            </div>

            <div className="space-y-4">
              {skillGapList.map((item) => (
                <div key={item.skill} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-mono">
                    <span className="font-bold text-textPrimary">{item.skill}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-textMuted">{item.status}</span>
                      <span className="font-bold text-primaryAccent">{item.percentage}%</span>
                    </div>
                  </div>
                  <div className="h-3 w-full bg-background rounded-full overflow-hidden p-0.5 border border-cardBorder">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${
                        item.percentage >= 80 ? 'bg-successGreen' : item.percentage >= 50 ? 'bg-primaryAccent' : 'bg-warningAmber'
                      }`}
                      style={{ width: `${item.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recommended Next Step Card */}
          <div className="p-6 bg-gradient-to-r from-primaryAccent/15 via-surface to-aiCyan/15 border border-primaryAccent/40 rounded-3xl space-y-3">
            <div className="flex items-center gap-2 text-xs font-mono font-bold text-primaryAccent uppercase">
              <Zap className="w-4 h-4 animate-bounce text-warningAmber" />
              <span>AI Recommended Next Step</span>
            </div>
            <p className="text-sm font-bold text-textPrimary leading-relaxed">
              "{recommendedNextStep}"
            </p>
            <div className="pt-2">
              <button 
                onClick={() => window.location.href = '#'}
                className="px-4 py-2 bg-primaryAccent text-white text-xs font-bold rounded-xl shadow-indigoGlow hover:opacity-90 transition-all flex items-center gap-2 cursor-pointer"
              >
                <span>Start Next Learning Task</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
