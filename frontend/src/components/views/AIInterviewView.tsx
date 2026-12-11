"use client";

import React, { useState } from 'react';
import { 
  Sparkles, CheckCircle2, Award, AlertTriangle
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';

export default function AIInterviewView() {
  const [role, setRole] = useState('AI/ML Engineer');
  const [interviewType, setInterviewType] = useState<'Technical' | 'DSA' | 'ML' | 'Project' | 'HR'>('Technical');
  const [candidateAnswer, setCandidateAnswer] = useState('');
  const [currentRound, setCurrentRound] = useState(1);
  const [report, setReport] = useState<any>(null);

  const sampleQuestions = {
    Technical: "How do you handle gradient vanishing or exploding during deep neural network training?",
    DSA: "Explain how you would optimize space complexity when searching for a cycle in a directed graph.",
    ML: "What metrics would you prioritize when evaluating a highly imbalanced fraud detection dataset?",
    Project: "Walk me through the architecture of your recent machine learning deployment pipeline.",
    HR: "Tell me about a time when a machine learning model failed in production and how you handled it."
  };

  const handleFinishInterview = () => {
    setReport({
      technical: 82,
      problemSolving: 71,
      communication: 76,
      confidence: 68,
      overallScore: 75,
      strengths: ["Clear explanation of gradient scaling & residual connections", "Good problem decomposition"],
      weaknesses: ["Needs deeper familiarity with ROC-AUC threshold tuning under extreme class imbalance"],
      recommendations: ["Review ML Evaluation metrics article", "Complete 3 imbalanced classification practice problems"]
    });
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto animate-page-enter">
      {/* Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 bg-card border border-cardBorder rounded-2xl shadow-large transition-colors duration-250">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="purple" pulse dot>AI Interview Simulator</Badge>
            <span className="text-xs text-textMuted font-medium">• Multi-Round Evaluation</span>
          </div>
          <h1 className="text-2xl font-extrabold text-textPrimary tracking-tight">AI Mock Interview Simulator</h1>
          <p className="text-xs text-textSecondary mt-1 max-w-2xl">
            Simulate realistic technical, DSA, ML, and HR interview rounds with an intelligent AI interviewer. Receive instant feedback and a detailed readiness scorecard.
          </p>
        </div>
      </div>

      {/* Role & Interview Type Selectors */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-[#15171D] border border-cardBorder rounded-2xl">
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold text-textPrimary">Target Role:</span>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="bg-background border border-cardBorder rounded-xl px-3 py-1.5 text-xs text-textPrimary focus:outline-none"
          >
            <option value="AI/ML Engineer">AI/ML Engineer</option>
            <option value="Full Stack Engineer">Full Stack Engineer</option>
            <option value="Data Scientist">Data Scientist</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          {['Technical', 'DSA', 'ML', 'Project', 'HR'].map((type) => (
            <button
              key={type}
              onClick={() => {
                setInterviewType(type as any);
                setReport(null);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                interviewType === type
                  ? 'bg-secondaryAccent/20 text-secondaryAccent border border-secondaryAccent/40'
                  : 'bg-background border border-cardBorder text-textMuted hover:text-textPrimary hover:bg-surfaceHover'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* Question & Answer Card */}
      {!report ? (
        <Card glow gradientBorder className="space-y-4">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Badge variant="purple">Round {currentRound} of 5</Badge>
              <Badge variant="blue">{interviewType} Round</Badge>
            </div>
            <span className="text-xs text-textMuted">Interviewer: Senior ML Engineer AI</span>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-background border border-cardBorder rounded-xl">
              <div className="text-xs font-bold text-secondaryAccent uppercase tracking-wider mb-1">AI Question</div>
              <p className="text-base font-bold text-textPrimary">{sampleQuestions[interviewType]}</p>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-textPrimary">Your Response</label>
              <textarea
                value={candidateAnswer}
                onChange={(e) => setCandidateAnswer(e.target.value)}
                rows={5}
                placeholder="Type your detailed explanation or walk through your solution..."
                className="w-full bg-background border border-cardBorder rounded-xl p-3.5 text-xs text-textPrimary placeholder:text-textMuted focus:outline-none focus:border-secondaryAccent transition-colors duration-250"
              />
            </div>

            <div className="flex justify-between items-center pt-2">
              <Button variant="secondary" size="sm" onClick={() => setCurrentRound(Math.min(5, currentRound + 1))}>
                Skip Question
              </Button>
              <Button variant="primary" onClick={handleFinishInterview} rightIcon={<CheckCircle2 className="w-4 h-4" />}>
                Submit & Complete Interview
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        /* Final Interview Scorecard Report */
        <Card glow gradientBorder className="space-y-4">
          <CardHeader>
            <CardTitle icon={<Award className="w-5 h-5 text-secondaryAccent" />}>Interview Scorecard Report</CardTitle>
            <Badge variant="emerald">Overall Score: {report.overallScore}%</Badge>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
              <div className="p-3 bg-background rounded-xl border border-cardBorder">
                <div className="text-xs text-textMuted font-bold">Technical Knowledge</div>
                <div className="text-xl font-extrabold text-primaryAccent mt-1">{report.technical}%</div>
              </div>
              <div className="p-3 bg-background rounded-xl border border-cardBorder">
                <div className="text-xs text-textMuted font-bold">Problem Solving</div>
                <div className="text-xl font-extrabold text-successGreen mt-1">{report.problemSolving}%</div>
              </div>
              <div className="p-3 bg-background rounded-xl border border-cardBorder">
                <div className="text-xs text-textMuted font-bold">Communication</div>
                <div className="text-xl font-extrabold text-secondaryAccent mt-1">{report.communication}%</div>
              </div>
              <div className="p-3 bg-background rounded-xl border border-cardBorder">
                <div className="text-xs text-textMuted font-bold">Confidence</div>
                <div className="text-xl font-extrabold text-warningAmber mt-1">{report.confidence}%</div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-successGreen/10 border border-successGreen/30 rounded-xl space-y-2">
                <span className="text-xs font-bold text-successGreen uppercase tracking-wider">Candidate Strengths</span>
                <ul className="text-xs text-textSecondary space-y-1 list-disc list-inside">
                  {report.strengths.map((s: string, i: number) => <li key={i}>{s}</li>)}
                </ul>
              </div>
              <div className="p-4 bg-dangerRose/10 border border-dangerRose/30 rounded-xl space-y-2">
                <span className="text-xs font-bold text-dangerRose uppercase tracking-wider">Areas for Improvement</span>
                <ul className="text-xs text-textSecondary space-y-1 list-disc list-inside">
                  {report.weaknesses.map((w: string, i: number) => <li key={i}>{w}</li>)}
                </ul>
              </div>
            </div>

            <Button variant="primary" className="w-full" onClick={() => setReport(null)}>
              Start Another Interview Round
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
