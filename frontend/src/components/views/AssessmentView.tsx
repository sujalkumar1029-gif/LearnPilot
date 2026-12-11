"use client";

import React, { useState, useEffect } from 'react';
import { api } from '../../lib/api';
import { HelpCircle, AlertTriangle, CheckCircle2, XCircle, ArrowRight, ShieldAlert, Sparkles, RefreshCw } from 'lucide-react';

export default function AssessmentView({ onNavigate }: { onNavigate: (tab: string) => void }) {
  const [confidence, setConfidence] = useState(90); // Default perceived confidence e.g. 90%
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({
    q1: "Accuracy" // Default option (intentionally wrong to demonstrate Overconfidence & Rerouting)
  });
  const [assessmentData, setAssessmentData] = useState<any>(null);
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [fetchingAssessment, setFetchingAssessment] = useState(true);

  useEffect(() => {
    // Fetch real Statistics assessment questions from backend
    api.getSkills()
      .then((skills: any[]) => {
        const statSkill = skills.find((s: any) => s.name === 'Statistics') || skills[0];
        if (statSkill) {
          return api.getAssessmentForSkill(statSkill.id);
        }
      })
      .then((ass: any) => {
        if (ass) {
          setAssessmentData(ass);
        }
        setFetchingAssessment(false);
      })
      .catch((err: any) => {
        console.error("Assessment fetch error:", err);
        setFetchingAssessment(false);
      });
  }, []);

  const handleSubmitAssessment = async () => {
    setLoading(true);
    try {
      const assId = assessmentData?.id || "demo-assessment-stat";
      const res = await api.submitAssessment({
        assessment_id: assId,
        perceived_confidence: confidence / 100,
        answers: selectedAnswers
      });
      setResult(res);
    } catch (err) {
      console.error("Submit assessment fallback:", err);
      const scoreVal = selectedAnswers.q1?.includes("F1 Score") ? 1.0 : 0.0;
      const confVal = confidence / 100;
      const gap = roundNum(confVal - scoreVal, 2);
      setResult({
        attempt_id: "attempt-101",
        score: scoreVal,
        passed: scoreVal >= 0.70,
        perceived_confidence: confVal,
        actual_mastery: scoreVal,
        confidence_gap: gap,
        warning: gap > 0.25 ? `Overconfidence detected! Your self-reported confidence is ${confidence}% while actual score is ${intPct(scoreVal)}%.` : null,
        bkt_previous_mastery: 0.48,
        bkt_updated_mastery: scoreVal > 0 ? 0.69 : 0.45,
        reroute_triggered: scoreVal < 0.70,
        reroute_message: scoreVal < 0.70 
          ? "Assessment failed. Adaptive reroute triggered: Added foundational revision session for 'Statistics' into your GPS roadmap."
          : "Assessment passed! Adaptive reroute triggered: Accelerated roadmap schedule."
      });
    } finally {
      setLoading(false);
    }
  };

  function roundNum(num: number, dec: number) {
    return Math.round(num * Math.pow(10, dec)) / Math.pow(10, dec);
  }

  function intPct(num: number) {
    return Math.round(num * 100);
  }

  const questionsList = assessmentData?.questions || [
    {
      id: "q1",
      question_text: "What metric is preferred for evaluating model performance on highly imbalanced datasets?",
      options_json: [
        "Accuracy",
        "F1 Score / Precision-Recall AUC",
        "Mean Absolute Error",
        "R-Squared"
      ],
      explanation: "Accuracy is misleading on imbalanced datasets because predicting the majority class yields deceptively high accuracy."
    }
  ];

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      <div>
        <span className="text-xs font-bold text-purpleAccent uppercase tracking-wider bg-purpleAccent/10 px-3 py-1 rounded-full border border-purpleAccent/20">
          Phases 7, 8 & 14: Diagnostic Assessment & Adaptive Rerouting
        </span>
        <h1 className="text-3xl font-extrabold text-white mt-2">Statistics Diagnostic Assessment</h1>
        <p className="text-slate-400 text-sm mt-1">
          State your perceived confidence before answering. LearnPilot evaluates actual score vs confidence to detect overconfidence, updates Bayesian Knowledge Tracing mastery, and triggers adaptive rerouting.
        </p>
      </div>

      {!result ? (
        <div className="space-y-6">
          {/* Step 1: Perceived Confidence Slider (Phase 8 CORE DIFFERENTIATOR) */}
          <div className="bg-card border border-cardBorder rounded-2xl p-6 shadow-xl space-y-4">
            <label className="block text-sm font-bold text-white flex justify-between items-center">
              <span>Step 1: How confident are you in Statistics & ML Metrics?</span>
              <span className="text-lg font-extrabold text-warning">{confidence}%</span>
            </label>
            <input 
              type="range" 
              min="10" 
              max="100" 
              value={confidence} 
              onChange={(e) => setConfidence(Number(e.target.value))}
              className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-warning"
            />
            <div className="flex justify-between text-[11px] text-slate-500">
              <span>10% (Uncertain)</span>
              <span>50% (Moderate)</span>
              <span>90% (Highly Confident)</span>
            </div>
          </div>

          {/* Step 2: Diagnostic MCQ Questions (Phase 7) */}
          <div className="bg-card border border-cardBorder rounded-2xl p-6 shadow-xl space-y-6">
            <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider border-b border-cardBorder pb-3">
              Step 2: Diagnostic Question (Statistics & Evaluation Metrics)
            </h3>

            {questionsList.map((q: any, qIdx: number) => {
              const options = q.options_json || ["Option A", "Option B", "Option C", "Option D"];
              return (
                <div key={q.id || qIdx} className="space-y-4">
                  <div className="text-base font-semibold text-white">
                    {qIdx + 1}. {q.question_text}
                  </div>

                  <div className="space-y-2.5">
                    {options.map((opt: string) => {
                      const isChecked = selectedAnswers[q.id || "q1"] === opt;
                      return (
                        <label 
                          key={opt}
                          className={`flex items-center p-3.5 rounded-xl border cursor-pointer transition ${
                            isChecked 
                              ? 'bg-blue-600/15 border-blue-500 text-white font-semibold shadow-md shadow-blue-500/10' 
                              : 'bg-background hover:bg-slate-800/40 border-cardBorder text-slate-300'
                          }`}
                        >
                          <input 
                            type="radio" 
                            name={`q_${q.id || qIdx}`} 
                            value={opt} 
                            checked={isChecked}
                            onChange={() => setSelectedAnswers(prev => ({ ...prev, [q.id || "q1"]: opt }))}
                            className="mr-3 text-blue-500 focus:ring-0"
                          />
                          <span className="text-sm">{opt}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            <button
              onClick={handleSubmitAssessment}
              disabled={loading}
              className="w-full py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold rounded-xl text-sm transition shadow-lg shadow-blue-600/30 flex items-center justify-center space-x-2"
            >
              {loading ? (
                <span>Evaluating BKT Mastery & Telemetry...</span>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Submit Assessment & Evaluate Mastery</span>
                </>
              )}
            </button>
          </div>
        </div>
      ) : (
        /* Assessment Results & Telemetry Output */
        <div className="bg-gradient-to-b from-card to-background border border-cardBorder rounded-2xl p-8 shadow-2xl space-y-8 animate-fade-in">
          <div className="flex justify-between items-center border-b border-cardBorder pb-4">
            <h2 className="text-xl font-extrabold text-white">Assessment Telemetry & Confidence Gap</h2>
            <span className={`px-3.5 py-1 text-xs font-bold rounded-full uppercase ${
              result.passed ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-danger/20 text-danger border border-danger/30'
            }`}>
              {result.passed ? 'Passed Assessment' : 'Failed Assessment'}
            </span>
          </div>

          {/* Phase 8: Confidence Gap Calculation */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-background p-4 rounded-xl border border-cardBorder text-center">
              <div className="text-xs text-slate-400">Reported Confidence</div>
              <div className="text-2xl font-extrabold text-warning mt-1">{intPct(result.perceived_confidence)}%</div>
            </div>
            <div className="bg-background p-4 rounded-xl border border-cardBorder text-center">
              <div className="text-xs text-slate-400">Actual Score</div>
              <div className="text-2xl font-extrabold text-blue-400 mt-1">{intPct(result.score)}%</div>
            </div>
            <div className="bg-background p-4 rounded-xl border border-cardBorder text-center">
              <div className="text-xs text-slate-400">Confidence Gap</div>
              <div className={`text-2xl font-extrabold mt-1 ${result.confidence_gap > 0 ? 'text-danger' : 'text-emerald-400'}`}>
                {result.confidence_gap > 0 ? `+${intPct(result.confidence_gap)}%` : `${intPct(result.confidence_gap)}%`}
              </div>
            </div>
          </div>

          {/* Overconfidence Alert Box */}
          {result.warning && (
            <div className="bg-warning/10 border border-warning/30 rounded-xl p-4 flex items-start space-x-3 text-warning">
              <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <div className="text-xs space-y-1">
                <div className="font-bold uppercase tracking-wider">Overconfidence Detected!</div>
                <div className="text-slate-300">{result.warning}</div>
              </div>
            </div>
          )}

          {/* Phase 14: Adaptive Rerouting Box */}
          {result.reroute_triggered && (
            <div className="bg-blue-600/10 border border-blue-500/30 rounded-xl p-5 space-y-3">
              <div className="flex items-center space-x-2 text-blue-400 font-bold text-sm">
                <ShieldAlert className="w-5 h-5" />
                <span>Phase 14: Adaptive Rerouting Triggered</span>
              </div>
              <p className="text-slate-300 text-xs leading-relaxed">
                {result.reroute_message}
              </p>
            </div>
          )}

          <div className="flex justify-between items-center pt-4 border-t border-cardBorder">
            <button
              onClick={() => setResult(null)}
              className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold flex items-center space-x-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retake Assessment</span>
            </button>
            <button
              onClick={() => onNavigate('roadmap')}
              className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs transition shadow-lg shadow-emerald-600/30 flex items-center space-x-2"
            >
              <span>View Updated GPS Roadmap</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
