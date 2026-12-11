"use client";

import React from 'react';

interface MasteryBarProps {
  label: string;
  percentage: number;
  status?: string;
  color?: 'blue' | 'emerald' | 'amber' | 'rose' | 'purple';
  showValue?: boolean;
}

export const MasteryBar: React.FC<MasteryBarProps> = ({
  label,
  percentage,
  status,
  color = 'blue',
  showValue = true,
}) => {
  const normPct = Math.min(100, Math.max(0, percentage));

  const barColors = {
    blue: 'from-blue-600 to-indigo-500',
    emerald: 'from-emerald-600 to-teal-400',
    amber: 'from-amber-500 to-orange-400',
    rose: 'from-rose-600 to-pink-500',
    purple: 'from-purple-600 to-indigo-400',
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs font-semibold">
        <span className="text-slate-200">{label}</span>
        <div className="flex items-center gap-2">
          {status && <span className="text-[11px] text-slate-400 font-normal">{status}</span>}
          {showValue && <span className="text-slate-300 font-bold">{Math.round(normPct)}%</span>}
        </div>
      </div>
      <div className="h-2.5 w-full bg-slate-800/80 rounded-full overflow-hidden p-0.5 border border-slate-700/40">
        <div
          className={`h-full bg-gradient-to-r ${barColors[color]} rounded-full transition-all duration-500 shadow-sm`}
          style={{ width: `${normPct}%` }}
        />
      </div>
    </div>
  );
};
