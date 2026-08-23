"use client";

import React, { useState } from 'react';
import { 
  MessageSquare, Sparkles, BookOpen, HelpCircle, FileCheck, 
  Crosshair, Bug, Layers, Lightbulb, Send, ArrowRight, AlertTriangle
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { api } from '../../lib/api';

export default function AITutorView() {
  const [activeMode, setActiveMode] = useState<'EXPLAIN' | 'SOCRATIC' | 'EXAM' | 'INTERVIEW' | 'DEBUG' | 'REVISION' | 'MENTOR'>('EXPLAIN');
  const [inputQuery, setInputQuery] = useState('Recursion & Base Conditions');
  const [isLoading, setIsLoading] = useState(false);
  const [modeResult, setModeResult] = useState<any>(null);

  const modes = [
    { id: 'EXPLAIN', label: 'Explain', icon: BookOpen, desc: 'Multilevel explanations, analogies & examples' },
    { id: 'SOCRATIC', label: 'Socratic', icon: HelpCircle, desc: 'Guided questioning & hints' },
    { id: 'EXAM', label: 'Exam', icon: FileCheck, desc: 'Timed quiz generation & evaluation' },
    { id: 'INTERVIEW', label: 'Interview', icon: Crosshair, desc: 'Technical & HR mock interview rounds' },
    { id: 'DEBUG', label: 'Debug', icon: Bug, desc: 'Code bug inspection & root cause analysis' },
    { id: 'REVISION', label: 'Revision', icon: Layers, desc: 'Flashcards & essential formula recall' },
    { id: 'MENTOR', label: 'Mentor', icon: Lightbulb, desc: 'Strategic advice on what to study next' },
  ];

  const handleRunMode = async () => {
    if (!inputQuery.trim()) return;
    setIsLoading(true);
    try {
      const res = await api.runAIMode(activeMode, inputQuery);
      setModeResult(res.output);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto animate-page-enter">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 bg-card border border-cardBorder rounded-2xl shadow-large transition-colors duration-250">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="cyan" pulse dot>AI Intelligence Core</Badge>
            <span className="text-xs text-textMuted font-medium">• 7 Operational Modes</span>
          </div>
          <h1 className="text-2xl font-extrabold text-textPrimary tracking-tight">Context-Aware AI Tutor & Copilot</h1>
          <p className="text-xs text-textSecondary mt-1 max-w-2xl">
            LearnPilot doesn't just chat. It analyzes your active goal, current BKT mastery vector, and mistake patterns to adapt how it teaches you.
          </p>
        </div>
      </div>

      {/* AI Mode Selector Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
        {modes.map((m) => {
          const Icon = m.icon;
          const isActive = activeMode === m.id;
          return (
            <button
              key={m.id}
              onClick={() => {
                setActiveMode(m.id as any);
                setModeResult(null);
              }}
              className={`p-3 rounded-2xl border text-left transition-all duration-200 cursor-pointer ${
                isActive
                  ? 'bg-primaryAccent/15 border-primaryAccent/50 text-textPrimary shadow-indigoGlow'
                  : 'bg-card border-cardBorder text-textMuted hover:text-textPrimary hover:bg-surfaceHover'
              }`}
            >
              <Icon className={`w-4 h-4 mb-2 ${isActive ? 'text-primaryAccent' : 'text-textMuted'}`} />
              <div className="text-xs font-bold">{m.label}</div>
              <div className="text-[10px] text-textMuted line-clamp-1 mt-0.5">{m.desc}</div>
            </button>
          );
        })}
      </div>

      {/* Input Query Bar */}
      <Card>
        <CardContent className="pt-5 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              placeholder={`Ask AI in ${activeMode} Mode (e.g. Recursion, Confusion Matrix, Binary Trees)...`}
              className="flex-1 bg-background border border-cardBorder rounded-xl px-4 py-3 text-sm text-textPrimary placeholder:text-textMuted focus:outline-none focus:border-primaryAccent transition-colors duration-250"
            />
            <Button
              variant="primary"
              isLoading={isLoading}
              onClick={handleRunMode}
              leftIcon={<Send className="w-4 h-4" />}
            >
              Execute {activeMode} Mode
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Output Results View */}
      {modeResult ? (
        <Card glow gradientBorder>
          <CardHeader>
            <CardTitle icon={<Sparkles className="w-5 h-5 text-aiCyan" />}>
              {activeMode} Output Response
            </CardTitle>
            <Badge variant="emerald">Live AI Generated</Badge>
          </CardHeader>
          <CardContent className="space-y-4">
            {activeMode === 'EXPLAIN' && (
              <div className="space-y-4">
                <div className="p-4 bg-background rounded-xl border border-cardBorder">
                  <span className="text-xs font-bold text-primaryAccent uppercase tracking-wider block mb-1">Simple Concept</span>
                  <p className="text-sm text-textPrimary leading-relaxed">{modeResult.simple_explanation}</p>
                </div>
                <div className="p-4 bg-background rounded-xl border border-cardBorder">
                  <span className="text-xs font-bold text-successGreen uppercase tracking-wider block mb-1">Technical Definition</span>
                  <p className="text-sm text-textSecondary font-mono leading-relaxed">{modeResult.technical_explanation}</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 bg-background rounded-xl border border-cardBorder">
                    <span className="text-xs font-bold text-warningAmber uppercase tracking-wider block mb-1">Real-World Analogy</span>
                    <p className="text-xs text-textSecondary">{modeResult.analogy}</p>
                  </div>
                  <div className="p-4 bg-background rounded-xl border border-cardBorder">
                    <span className="text-xs font-bold text-dangerRose uppercase tracking-wider block mb-1">Common Pitfalls</span>
                    <ul className="text-xs text-textSecondary space-y-1 list-disc list-inside">
                      {modeResult.common_mistakes?.map((m: string, i: number) => <li key={i}>{m}</li>)}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {activeMode === 'SOCRATIC' && (
              <div className="space-y-4">
                <div className="p-4 bg-primaryAccent/10 border border-primaryAccent/30 rounded-xl">
                  <span className="text-xs font-bold text-primaryAccent uppercase tracking-wider block mb-1">Guiding Socratic Question</span>
                  <p className="text-sm font-semibold text-textPrimary">{modeResult.guiding_question}</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3 bg-background rounded-xl border border-cardBorder">
                    <span className="text-xs font-bold text-warningAmber block mb-1">Hint 1</span>
                    <p className="text-xs text-textSecondary">{modeResult.hint_1}</p>
                  </div>
                  <div className="p-3 bg-background rounded-xl border border-cardBorder">
                    <span className="text-xs font-bold text-successGreen block mb-1">Hint 2</span>
                    <p className="text-xs text-textSecondary">{modeResult.hint_2}</p>
                  </div>
                </div>
              </div>
            )}

            {activeMode === 'EXAM' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center text-xs font-semibold text-textSecondary pb-2 border-b border-cardBorder">
                  <span>Exam Title: {modeResult.exam_title}</span>
                  <span className="text-warningAmber">Time Limit: {modeResult.time_limit_minutes} mins</span>
                </div>
                {modeResult.questions?.map((q: any, i: number) => (
                  <div key={i} className="p-4 bg-background rounded-xl border border-cardBorder space-y-2">
                    <div className="text-xs font-bold text-primaryAccent">Q{i + 1} ({q.type})</div>
                    <p className="text-sm font-medium text-textPrimary">{q.text}</p>
                    {q.options && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2">
                        {q.options.map((opt: string, idx: number) => (
                          <div key={idx} className="p-2 bg-surfaceElevated rounded-lg border border-cardBorder text-xs text-textSecondary">
                            {opt}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {activeMode === 'INTERVIEW' && (
              <div className="space-y-4">
                <div className="p-4 bg-secondaryAccent/10 border border-secondaryAccent/30 rounded-xl">
                  <div className="text-xs font-bold text-secondaryAccent uppercase tracking-wider mb-1">Interviewer Role: {modeResult.role}</div>
                  <p className="text-sm font-semibold text-textPrimary">{modeResult.question}</p>
                </div>
                <div className="p-4 bg-background rounded-xl border border-cardBorder space-y-2">
                  <span className="text-xs font-bold text-primaryAccent uppercase tracking-wider">Follow-Up Questions</span>
                  {modeResult.follow_ups?.map((f: string, i: number) => (
                    <div key={i} className="text-xs text-textSecondary flex items-center gap-2">
                      <ArrowRight className="w-3 h-3 text-primaryAccent shrink-0" /> {f}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeMode === 'DEBUG' && (
              <div className="space-y-4">
                <div className="p-4 bg-dangerRose/10 border border-dangerRose/30 rounded-xl flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-dangerRose shrink-0 mt-0.5" />
                  <div>
                    <span className="text-xs font-bold text-dangerRose uppercase tracking-wider">Detected Error</span>
                    <p className="text-sm font-semibold text-textPrimary">{modeResult.detected_bug}</p>
                    <p className="text-xs text-textSecondary mt-1">{modeResult.root_cause}</p>
                  </div>
                </div>
                <div className="p-4 bg-background rounded-xl border border-cardBorder">
                  <span className="text-xs font-bold text-successGreen uppercase tracking-wider block mb-2">Corrected Code</span>
                  <pre className="text-xs font-mono text-successGreen">{modeResult.corrected_snippet}</pre>
                </div>
              </div>
            )}

            {activeMode === 'REVISION' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {modeResult.flashcards?.map((fc: any, i: number) => (
                    <div key={i} className="p-4 bg-background rounded-xl border border-cardBorder space-y-1">
                      <span className="text-xs font-bold text-primaryAccent uppercase">Flashcard #{i + 1}</span>
                      <div className="text-sm font-bold text-textPrimary">{fc.front}</div>
                      <p className="text-xs text-textSecondary pt-1 border-t border-cardBorder">{fc.back}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeMode === 'MENTOR' && (
              <div className="p-5 bg-gradient-to-r from-primaryAccent/15 to-successGreen/15 border border-successGreen/30 rounded-xl space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-xs font-extrabold text-successGreen uppercase tracking-wider">Strategic Recommendation</span>
                    <h4 className="text-base font-bold text-textPrimary mt-0.5">{modeResult.recommendation}</h4>
                  </div>
                  <Badge variant="emerald">{modeResult.estimated_time_minutes} Mins</Badge>
                </div>
                <p className="text-xs text-textSecondary">{modeResult.why}</p>
                <Button variant="primary" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                  {modeResult.target_action}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        <Card className="text-center py-12">
          <MessageSquare className="w-12 h-12 text-textMuted mx-auto mb-3 animate-pulse" />
          <h3 className="text-sm font-bold text-textPrimary">Select an AI Mode and execute a query</h3>
          <p className="text-xs text-textMuted mt-1 max-w-sm mx-auto">
            Choose from Explain, Socratic, Exam, Interview, Debug, Revision, or Mentor mode above.
          </p>
        </Card>
      )}
    </div>
  );
}
