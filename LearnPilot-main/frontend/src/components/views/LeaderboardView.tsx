"use client";

import React, { useEffect, useState } from 'react';
import { Trophy, RefreshCcw, Award } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { api } from '../../lib/api';
import { Button } from '../ui/Button';

export default function LeaderboardView() {
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLeaderboard = async () => {
    setLoading(true);
    try {
      const res = await api.getLeaderboard();
      setLeaderboard(res);
    } catch (e) {
      console.error(e);
      setLeaderboard([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto animate-page-enter select-none">
      {/* Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 bg-card border border-cardBorder rounded-2xl shadow-large transition-colors duration-250">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="amber" pulse dot font-mono>DATABASE RANKINGS</Badge>
            <span className="text-xs text-textMuted font-medium">• Verified Flight XP</span>
          </div>
          <h1 className="text-2xl font-extrabold text-textPrimary tracking-tight">Global Flight Rankings</h1>
          <p className="text-xs text-textSecondary mt-1 max-w-2xl">
            Rankings update dynamically based on real user quiz completions, game battles, and study consistency stored in the database.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={fetchLeaderboard} leftIcon={<RefreshCcw className="w-3.5 h-3.5" />}>
          Refresh Rankings
        </Button>
      </div>

      {/* Leaderboard Table */}
      <Card glow gradientBorder>
        <CardHeader>
          <CardTitle icon={<Trophy className="w-5 h-5 text-warningAmber" />}>Top Global Rankings</CardTitle>
          <Badge variant="amber">Live Database Feed</Badge>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-8 text-center text-xs text-textMuted font-mono">Loading rankings from database...</div>
          ) : leaderboard.length > 0 ? (
            <div className="divide-y divide-cardBorder">
              {leaderboard.map((item) => (
                <div
                  key={item.rank}
                  className={`p-4 flex items-center justify-between transition-colors ${
                    item.is_current_user ? 'bg-primaryAccent/15 border-l-4 border-l-primaryAccent font-bold' : 'hover:bg-surfaceHover'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-8 text-center text-sm font-extrabold text-textMuted font-mono">
                      {item.rank === 1 ? '🥇' : item.rank === 2 ? '🥈' : item.rank === 3 ? '🥉' : `#${item.rank}`}
                    </div>
                    <div>
                      <div className="text-sm font-bold text-textPrimary flex items-center gap-2">
                        {item.name}
                        {item.is_current_user && <Badge variant="blue">You</Badge>}
                      </div>
                      <div className="text-xs text-textSecondary font-mono">Lvl {item.level}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-6 font-mono">
                    <div className="text-right">
                      <div className="text-xs font-bold text-warningAmber">{item.xp.toLocaleString()} XP</div>
                      <div className="text-[10px] text-textMuted">{item.streak}D Streak</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-12 text-center space-y-3">
              <Award className="w-10 h-10 text-textMuted mx-auto" />
              <h3 className="text-sm font-bold text-textPrimary">NO RANKING DATA YET</h3>
              <p className="text-xs text-textMuted max-w-sm mx-auto">
                Complete your first practice challenge or quiz to earn Flight XP and enter the global rankings.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
