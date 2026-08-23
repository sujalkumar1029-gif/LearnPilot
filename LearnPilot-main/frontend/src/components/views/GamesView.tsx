"use client";

import React, { useState } from 'react';
import { 
  Swords, Bug, GitFork, Flame, ShieldAlert, 
  Play, Clock, Trophy, CheckCircle2, Award
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';

export default function GamesView() {
  const { user, refreshUser } = useAuth();
  const [activeGame, setActiveGame] = useState<'CODE_BATTLE' | 'DEBUG_DUNGEON' | 'CONCEPT_QUEST' | '60S_CHALLENGE' | 'AI_MYSTERY'>('CODE_BATTLE');
  const [dungeonFloor, setDungeonFloor] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [gameSuccessMsg, setGameSuccessMsg] = useState('');

  const games = [
    { id: 'CODE_BATTLE', title: 'Code Battle', subtitle: 'Head-to-Head Duel', icon: Swords, badge: 'PvP / AI' },
    { id: 'DEBUG_DUNGEON', title: 'Debug Dungeon', subtitle: 'RPG Bug Hunter', icon: Bug, badge: 'RPG Floor 1' },
    { id: 'CONCEPT_QUEST', title: 'Concept Quest', subtitle: 'Skill Graph Quest', icon: GitFork, badge: '5 Bosses' },
    { id: '60S_CHALLENGE', title: '60-Sec Challenge', subtitle: 'Daily Speed Sprint', icon: Flame, badge: 'Daily' },
    { id: 'AI_MYSTERY', title: 'AI Mystery', subtitle: 'Incident Investigation', icon: ShieldAlert, badge: 'Scenario' },
  ];

  const handleGameSubmit = async (score: number) => {
    setIsSubmitting(true);
    setGameSuccessMsg('');
    try {
      const res = await api.submitGameScore(activeGame, score, 100.0);
      setGameSuccessMsg(res.message);
      await refreshUser();
    } catch (e: any) {
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  const playerName = user?.full_name ? `${user.full_name} (You)` : 'You';

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto animate-page-enter select-none">
      {/* Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 bg-card border border-cardBorder rounded-2xl shadow-large transition-colors duration-250">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="amber" pulse dot font-mono>Educational Gaming Engine</Badge>
            <span className="text-xs text-textMuted font-medium">• Learn by Playing</span>
          </div>
          <h1 className="text-2xl font-extrabold text-textPrimary tracking-tight">Educational Games Arena</h1>
          <p className="text-xs text-textSecondary mt-1 max-w-2xl">
            Test your code debugging, speed recall, and problem solving in competitive educational games. Win matches to earn real XP and level up.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="px-4 py-2 bg-background border border-cardBorder rounded-xl text-center">
            <div className="text-[10px] text-textMuted font-bold uppercase font-mono">Your Flight XP</div>
            <div className="text-lg font-extrabold text-warningAmber flex items-center gap-1 font-mono">
              <Award className="w-4 h-4" /> {(user?.xp || 0).toLocaleString()} XP
            </div>
          </div>
        </div>
      </div>

      {/* Feedback Banner */}
      {gameSuccessMsg && (
        <div className="p-4 bg-successGreen/15 border border-successGreen/30 rounded-2xl text-xs font-bold text-successGreen flex items-center justify-between animate-fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>{gameSuccessMsg}</span>
          </div>
          <Badge variant="emerald">+XP Awarded</Badge>
        </div>
      )}

      {/* Game Selection Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {games.map((g) => {
          const Icon = g.icon;
          const isActive = activeGame === g.id;
          return (
            <button
              key={g.id}
              onClick={() => {
                setActiveGame(g.id as any);
                setGameSuccessMsg('');
              }}
              className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                isActive
                  ? 'bg-warningAmber/15 border-warningAmber/50 text-textPrimary shadow-subtle'
                  : 'bg-card border-cardBorder text-textMuted hover:text-textPrimary hover:bg-surfaceHover'
              }`}
            >
              <div className="flex justify-between items-start mb-2">
                <Icon className={`w-5 h-5 ${isActive ? 'text-warningAmber' : 'text-textMuted'}`} />
                <Badge variant="amber">{g.badge}</Badge>
              </div>
              <div className="text-sm font-bold text-textPrimary">{g.title}</div>
              <div className="text-[11px] text-textMuted mt-0.5">{g.subtitle}</div>
            </button>
          );
        })}
      </div>

      {/* Active Game Interface Container */}
      <Card glow gradientBorder className="space-y-4">
        {activeGame === 'CODE_BATTLE' && (
          <CardContent className="pt-6 space-y-5">
            <div className="flex items-center justify-between pb-4 border-b border-cardBorder">
              <div>
                <Badge variant="amber">Code Battle Arena</Badge>
                <h3 className="text-lg font-bold text-textPrimary mt-1">Challenge: Recursive Factorial Match</h3>
              </div>
              <div className="flex items-center gap-3 text-xs font-bold text-textSecondary font-mono">
                <span className="flex items-center gap-1 text-dangerRose"><Clock className="w-4 h-4" /> 02:45 Left</span>
                <span className="text-warningAmber">+150 XP Target</span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="p-4 bg-background rounded-xl border border-cardBorder space-y-2">
                <div className="text-xs font-bold text-primaryAccent">Player 1: {playerName}</div>
                <div className="p-3 bg-surfaceElevated rounded-lg font-mono text-xs text-successGreen border border-cardBorder">
                  def factorial(n):<br/>
                  &nbsp;&nbsp;if n &lt;= 1: return 1<br/>
                  &nbsp;&nbsp;return n * factorial(n - 1)
                </div>
                <Badge variant="emerald">Tests Passed (3/3)</Badge>
              </div>

              <div className="p-4 bg-background rounded-xl border border-cardBorder space-y-2">
                <div className="text-xs font-bold text-secondaryAccent">Player 2: AI Bot</div>
                <div className="p-3 bg-surfaceElevated rounded-lg font-mono text-xs text-textMuted border border-cardBorder">
                  def factorial(n):<br/>
                  &nbsp;&nbsp;return n * factorial(n-1) # Bug: missing base
                </div>
                <Badge variant="rose">Tests Failed (0/3)</Badge>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <Button
                variant="primary"
                isLoading={isSubmitting}
                onClick={() => handleGameSubmit(150)}
                rightIcon={<Trophy className="w-4 h-4" />}
              >
                Submit Battle Solution (+150 XP)
              </Button>
            </div>
          </CardContent>
        )}

        {activeGame === 'DEBUG_DUNGEON' && (
          <CardContent className="pt-6 space-y-5">
            <div className="flex items-center justify-between pb-4 border-b border-cardBorder">
              <div>
                <Badge variant="purple">Floor {dungeonFloor} — The Boundary Chamber</Badge>
                <h3 className="text-lg font-bold text-textPrimary mt-1">Defeat the Off-By-One Bug Boss</h3>
              </div>
              <Badge variant="emerald">Health: 100/100 HP</Badge>
            </div>

            <div className="p-4 bg-background rounded-xl border border-cardBorder font-mono text-xs text-dangerRose">
              <pre>{`arr = [10, 20, 30, 40]\nfor i in range(len(arr)):\n    print(arr[i + 1]) # Identify the bug!`}</pre>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                "IndexError: list index out of range",
                "SyntaxError: invalid loop range",
                "TypeError: string indices must be integers"
              ].map((opt, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setDungeonFloor(dungeonFloor + 1);
                    handleGameSubmit(100);
                  }}
                  className="p-3 bg-background hover:bg-surfaceHover border border-cardBorder hover:border-secondaryAccent/40 rounded-xl text-xs font-semibold text-textSecondary hover:text-textPrimary text-left transition-all cursor-pointer"
                >
                  {opt}
                </button>
              ))}
            </div>
          </CardContent>
        )}

        {activeGame === 'CONCEPT_QUEST' && (
          <CardContent className="pt-6 space-y-4">
            <div className="text-base font-bold text-textPrimary mb-2">Skill Progression Quest Map</div>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              {[
                { name: 'Python Basics', status: 'Unlocked', xp: '200 XP' },
                { name: 'NumPy & Pandas', status: 'Unlocked', xp: '350 XP' },
                { name: 'Machine Learning', status: 'In Progress', xp: '500 XP' },
                { name: 'Deep Learning', status: 'Locked', xp: '750 XP' },
              ].map((q, idx) => (
                <div key={idx} className="p-4 bg-background rounded-xl border border-cardBorder space-y-2">
                  <div className="text-xs font-bold text-warningAmber">Stage {idx + 1}</div>
                  <div className="text-sm font-bold text-textPrimary">{q.name}</div>
                  <Badge variant={q.status === 'Unlocked' ? 'emerald' : q.status === 'In Progress' ? 'amber' : 'slate'}>
                    {q.status}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        )}

        {activeGame === '60S_CHALLENGE' && (
          <CardContent className="pt-6 space-y-4 text-center py-8">
            <Flame className="w-12 h-12 text-warningAmber mx-auto animate-bounce" />
            <h3 className="text-lg font-extrabold text-textPrimary">60-Second Daily Sprint</h3>
            <p className="text-xs text-textSecondary max-w-md mx-auto">
              Answer fast-paced recall questions in 60 seconds to set your daily streak record!
            </p>
            <Button
              variant="primary"
              className="mx-auto"
              isLoading={isSubmitting}
              onClick={() => handleGameSubmit(120)}
              leftIcon={<Play className="w-4 h-4" />}
            >
              Start 60s Sprint (+120 XP)
            </Button>
          </CardContent>
        )}

        {activeGame === 'AI_MYSTERY' && (
          <CardContent className="pt-6 space-y-4">
            <div className="p-4 bg-background border border-cardBorder rounded-xl space-y-2">
              <span className="text-xs font-bold text-dangerRose uppercase">Scenario Incident #104</span>
              <h4 className="text-sm font-bold text-textPrimary">Production Latency Spike on AI Server</h4>
              <p className="text-xs text-textSecondary">
                Clues: CPU utilization is 92%, Memory is 78%, Database latency is normal, Network bandwidth is 15%.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                onClick={() => handleGameSubmit(200)}
                className="p-3 bg-background border border-cardBorder rounded-xl text-xs font-semibold text-textSecondary hover:text-textPrimary text-left hover:border-primaryAccent cursor-pointer"
              >
                A) CPU bound task: Infinite recursion or unoptimized matrix multiplication loop
              </button>
              <button
                onClick={() => handleGameSubmit(50)}
                className="p-3 bg-background border border-cardBorder rounded-xl text-xs font-semibold text-textSecondary hover:text-textPrimary text-left hover:border-primaryAccent cursor-pointer"
              >
                B) Database lock contention
              </button>
            </div>
          </CardContent>
        )}
      </Card>
    </div>
  );
}
