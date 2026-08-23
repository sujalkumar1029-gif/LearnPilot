"use client";

import React, { useState, useEffect } from 'react';
import { 
  Sparkles, ArrowRight, CheckCircle2, XCircle, BookOpen
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { api } from '../../lib/api';

export default function MistakeNotebookView() {
  const [mistakes, setMistakes] = useState<any[]>([]);
  const [patterns, setPatterns] = useState<any>(null);
  const [selectedErrorType, setSelectedErrorType] = useState<string>('ALL');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadMistakes() {
      try {
        const [mList, pData] = await Promise.all([
          api.getMistakes(),
          api.getMistakePatterns()
        ]);
        setMistakes(mList);
        setPatterns(pData);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    loadMistakes();
  }, []);

  const errorTypes = ['ALL', 'Boundary Condition', 'Concept Flaw', 'Syntax Error', 'Calculation Error'];

  const filteredMistakes = selectedErrorType === 'ALL'
    ? mistakes
    : mistakes.filter(m => m.error_type === selectedErrorType);

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto animate-page-enter">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 bg-card border border-cardBorder rounded-2xl shadow-large transition-colors duration-250">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="rose" pulse dot>AI Mistake Notebook</Badge>
            <span className="text-xs text-textMuted font-medium">• Automated Pattern Detection</span>
          </div>
          <h1 className="text-2xl font-extrabold text-textPrimary tracking-tight">Mistake Logbook</h1>
          <p className="text-xs text-textSecondary mt-1 max-w-2xl">
            LearnPilot automatically logs your assessment and practice mistakes, categorizes error types, and generates targeted recovery drills.
          </p>
        </div>
      </div>

      {/* AI Pattern Detection Highlight */}
      {patterns && (
        <Card glow className="bg-gradient-to-r from-warningAmber/15 via-card to-background border-warningAmber/30">
          <CardContent className="pt-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-warningAmber/20 flex items-center justify-center text-warningAmber shrink-0">
                <Sparkles className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-extrabold text-warningAmber uppercase tracking-wider">AI Weakness Pattern Detected</span>
                  <Badge variant="amber">{patterns.detected_pattern}</Badge>
                </div>
                <p className="text-xs text-textPrimary mt-1 font-medium leading-relaxed">{patterns.summary}</p>
                <div className="text-[11px] text-warningAmber mt-1 font-semibold">
                  Action: {patterns.recommended_action}
                </div>
              </div>
            </div>
            <Button variant="primary" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
              Start Practice Drill
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {errorTypes.map((type) => (
            <button
              key={type}
              onClick={() => setSelectedErrorType(type)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                selectedErrorType === type
                  ? 'bg-dangerRose/20 text-dangerRose border border-dangerRose/40'
                  : 'bg-card border border-cardBorder text-textMuted hover:text-textPrimary hover:bg-surfaceHover'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
        <div className="text-xs text-textMuted font-medium">
          Showing <span className="text-textPrimary font-bold">{filteredMistakes.length}</span> recorded mistakes
        </div>
      </div>

      {/* Mistake Cards List */}
      <div className="space-y-4">
        {filteredMistakes.map((m, idx) => (
          <Card key={m.id || idx}>
            <CardHeader className="pb-2 mb-2">
              <div className="flex items-center gap-2">
                <Badge variant="purple">{m.topic}</Badge>
                <Badge variant={m.error_type === 'Boundary Condition' ? 'rose' : 'amber'}>
                  {m.error_type}
                </Badge>
              </div>
              <span className="text-[11px] text-textMuted">Logged in Assessment</span>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="text-sm font-semibold text-textPrimary leading-relaxed">
                {m.question_text}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="p-3 bg-dangerRose/10 border border-dangerRose/20 rounded-xl space-y-1">
                  <div className="text-[11px] font-bold text-dangerRose flex items-center gap-1">
                    <XCircle className="w-3.5 h-3.5" /> Your Answer
                  </div>
                  <div className="text-xs font-mono text-dangerRose">{m.user_answer}</div>
                </div>

                <div className="p-3 bg-successGreen/10 border border-successGreen/20 rounded-xl space-y-1">
                  <div className="text-[11px] font-bold text-successGreen flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Correct Answer
                  </div>
                  <div className="text-xs font-mono text-successGreen">{m.correct_answer}</div>
                </div>
              </div>

              {m.explanation && (
                <div className="p-3 bg-background border border-cardBorder rounded-xl text-xs text-textSecondary flex items-start gap-2">
                  <BookOpen className="w-4 h-4 text-primaryAccent shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-primaryAccent">AI Explanation: </span>
                    {m.explanation}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
