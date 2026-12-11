"use client";

import React from 'react';
import { 
  Flame, CheckCircle2, Zap
} from 'lucide-react';
import { Card, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { MasteryBar } from '../ui/MasteryBar';

export default function ChallengesView() {
  const dailyMissions = [
    { title: 'Solve 3 Recursion Practice Problems', xp: '+150 XP', progress: 100, status: 'Claimable' },
    { title: 'Complete 1 Debug Dungeon Floor', xp: '+200 XP', progress: 66, status: 'In Progress' },
    { title: 'Review 5 Flashcards in Revision Mode', xp: '+100 XP', progress: 40, status: 'In Progress' },
    { title: 'Maintain 12-Day Daily Streak', xp: '+300 XP', progress: 100, status: 'Completed' },
  ];

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto animate-page-enter">
      {/* Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 bg-card border border-cardBorder rounded-2xl shadow-large transition-colors duration-250">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="amber" pulse dot>Daily Missions & Challenges</Badge>
            <span className="text-xs text-textMuted font-medium">• Reset in 08h 15m</span>
          </div>
          <h1 className="text-2xl font-extrabold text-textPrimary tracking-tight">Daily Missions Hub</h1>
          <p className="text-xs text-textSecondary mt-1 max-w-2xl">
            Complete daily learning tasks, maintain your active streak, and claim XP rewards to level up your rank.
          </p>
        </div>
      </div>

      {/* Daily Missions List */}
      <div className="space-y-4">
        {dailyMissions.map((m, idx) => (
          <Card key={idx} glow={m.status === 'Claimable'}>
            <CardContent className="pt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 flex-1">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-white shrink-0 ${
                  m.status === 'Completed' || m.status === 'Claimable'
                    ? 'bg-successGreen/20 text-successGreen border border-successGreen/30'
                    : 'bg-warningAmber/20 text-warningAmber border border-warningAmber/30'
                }`}>
                  {m.status === 'Completed' ? <CheckCircle2 className="w-5 h-5 text-successGreen" /> : <Flame className="w-5 h-5 text-warningAmber" />}
                </div>
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold text-textPrimary">{m.title}</h4>
                    <span className="text-xs font-bold text-warningAmber">{m.xp}</span>
                  </div>
                  <MasteryBar label="" percentage={m.progress} color={m.progress === 100 ? 'emerald' : 'amber'} showValue={false} />
                </div>
              </div>
              <div className="shrink-0">
                {m.status === 'Claimable' ? (
                  <Button variant="primary" size="sm" leftIcon={<Zap className="w-3.5 h-3.5" />}>
                    Claim {m.xp}
                  </Button>
                ) : m.status === 'Completed' ? (
                  <Badge variant="emerald">Claimed</Badge>
                ) : (
                  <Badge variant="amber">{m.progress}% Done</Badge>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
