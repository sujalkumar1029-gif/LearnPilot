"use client";

import React, { useState } from 'react';
import { 
  Target, Code, HelpCircle, Hash, Sparkles, CheckCircle2, 
  XCircle, Bookmark, ShieldAlert, ArrowRight, RotateCcw, Award
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';

export default function PracticeView() {
  const [practiceType, setPracticeType] = useState<'MCQ' | 'CODING' | 'NUMERICAL' | 'VIVA'>('MCQ');
  const [selectedTopic, setSelectedTopic] = useState('Recursion & DSA');
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const sampleQuestions = {
    MCQ: {
      question: "What is the primary condition required for a recursive algorithm to avoid infinite memory allocation?",
      options: [
        "A base case that terminates execution without making further self-calls",
        "A global variable that tracks stack depth",
        "An explicit iterative loop wrapper",
        "A multi-threaded queue handler"
      ],
      correctAnswer: "A base case that terminates execution without making further self-calls",
      explanation: "Without a reachable base case, recursive stack frames continuously accumulate until stack memory is exhausted (StackOverflowError)."
    },
    CODING: {
      question: "Write a function `isPalindrome(s: str) -> bool` using recursion. Ensure empty strings and single characters return True.",
      codeTemplate: "def is_palindrome(s: str) -> bool:\n    if len(s) <= 1:\n        return True\n    if s[0] != s[-1]:\n        return False\n    return is_palindrome(s[1:-1])",
      correctAnswer: "is_palindrome(s[1:-1])",
      explanation: "The base case `len(s) <= 1` stops execution when the string shrinks to 0 or 1 character."
    },
    NUMERICAL: {
      question: "Given a binary search tree with 1,023 nodes, what is the maximum number of comparisons required in the worst-case scenario?",
      options: ["10 comparisons", "512 comparisons", "1,023 comparisons"],
      correctAnswer: "10 comparisons",
      explanation: "For a balanced BST, binary search depth is log2(N + 1) = log2(1024) = 10 comparisons."
    },
    VIVA: {
      question: "Explain the difference between tail recursion and head recursion, and state which one compilers can optimize.",
      options: [
        "Tail recursion makes the recursive call as its final action; compilers can optimize it into an iterative loop.",
        "Head recursion processes values after the recursive call finishes.",
        "Neither form can be optimized by modern compilers."
      ],
      correctAnswer: "Tail recursion makes the recursive call as its final action; compilers can optimize it into an iterative loop.",
      explanation: "Tail Call Optimization (TCO) replaces the current stack frame rather than creating a new one."
    }
  };

  const currentQ = sampleQuestions[practiceType];

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto animate-page-enter">
      {/* Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 bg-card border border-cardBorder rounded-2xl shadow-large transition-colors duration-250">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="blue" pulse dot>Adaptive Practice Engine</Badge>
            <span className="text-xs text-textMuted font-medium">• Instant Feedback & BKT Integration</span>
          </div>
          <h1 className="text-2xl font-extrabold text-textPrimary tracking-tight">Adaptive Training Deck</h1>
          <p className="text-xs text-textSecondary mt-1 max-w-2xl">
            Target missing skills with custom MCQs, coding challenges, numerical problems, and viva questions. Answers directly update your Bayesian Knowledge Tracing score.
          </p>
        </div>
      </div>

      {/* Practice Mode Selector */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { id: 'MCQ', label: 'Multiple Choice', icon: Target },
          { id: 'CODING', label: 'Coding Problems', icon: Code },
          { id: 'NUMERICAL', label: 'Numerical / Math', icon: Hash },
          { id: 'VIVA', label: 'Viva & Interviews', icon: HelpCircle },
        ].map((m) => {
          const Icon = m.icon;
          const isActive = practiceType === m.id;
          return (
            <button
              key={m.id}
              onClick={() => {
                setPracticeType(m.id as any);
                setSelectedOption(null);
                setIsSubmitted(false);
              }}
              className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                isActive
                  ? 'bg-primaryAccent/15 border-primaryAccent/50 text-textPrimary shadow-indigoGlow'
                  : 'bg-card border-cardBorder text-textMuted hover:text-textPrimary hover:bg-surfaceHover'
              }`}
            >
              <Icon className={`w-5 h-5 mb-2 ${isActive ? 'text-primaryAccent' : 'text-textMuted'}`} />
              <div className="text-sm font-bold">{m.label}</div>
            </button>
          );
        })}
      </div>

      {/* Question Card */}
      <Card glow gradientBorder className="space-y-4">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Badge variant="blue">{selectedTopic}</Badge>
            <Badge variant="amber">Intermediate</Badge>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" leftIcon={<Bookmark className="w-3.5 h-3.5" />}>
              Bookmark
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-base font-bold text-textPrimary leading-relaxed">
            {currentQ.question}
          </div>

          {practiceType === 'CODING' && 'codeTemplate' in currentQ && (
            <div className="p-4 bg-background rounded-xl border border-cardBorder font-mono text-xs text-successGreen">
              <pre>{currentQ.codeTemplate}</pre>
            </div>
          )}

          {/* Options */}
          {'options' in currentQ && currentQ.options && (
            <div className="space-y-2 pt-2">
              {currentQ.options.map((opt, idx) => {
                const isSelected = selectedOption === opt;
                let optBorder = 'border-cardBorder bg-background hover:bg-surfaceHover';
                if (isSubmitted) {
                  if (opt === currentQ.correctAnswer) optBorder = 'border-successGreen/60 bg-successGreen/15 text-successGreen font-bold';
                  else if (isSelected) optBorder = 'border-dangerRose/60 bg-dangerRose/15 text-dangerRose font-bold';
                } else if (isSelected) {
                  optBorder = 'border-primaryAccent/60 bg-primaryAccent/15 text-textPrimary font-bold';
                }

                return (
                  <button
                    key={idx}
                    onClick={() => !isSubmitted && setSelectedOption(opt)}
                    className={`w-full text-left p-3.5 rounded-xl border ${optBorder} transition-all text-xs font-semibold flex items-center justify-between cursor-pointer`}
                  >
                    <span>{opt}</span>
                    {isSubmitted && opt === currentQ.correctAnswer && (
                      <CheckCircle2 className="w-4 h-4 text-successGreen shrink-0" />
                    )}
                    {isSubmitted && isSelected && opt !== currentQ.correctAnswer && (
                      <XCircle className="w-4 h-4 text-dangerRose shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-between pt-4 border-t border-cardBorder">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setSelectedOption(null);
                setIsSubmitted(false);
              }}
              leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
            >
              Reset
            </Button>

            {!isSubmitted ? (
              <Button
                variant="primary"
                disabled={!selectedOption}
                onClick={() => setIsSubmitted(true)}
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                Submit Answer
              </Button>
            ) : (
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" leftIcon={<ShieldAlert className="w-3.5 h-3.5 text-dangerRose" />}>
                  Save to Mistake Notebook
                </Button>
                <Button variant="primary" size="sm" rightIcon={<Award className="w-3.5 h-3.5" />}>
                  Next Question (+15 XP)
                </Button>
              </div>
            )}
          </div>

          {/* Explanation Banner */}
          {isSubmitted && (
            <div className="p-4 bg-background border border-cardBorder rounded-xl space-y-1 animate-fade-in">
              <div className="text-xs font-bold text-primaryAccent uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-primaryAccent" /> AI Explanation
              </div>
              <p className="text-xs text-textSecondary leading-relaxed">{currentQ.explanation}</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
