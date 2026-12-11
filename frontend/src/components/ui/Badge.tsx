"use client";

import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'blue' | 'emerald' | 'amber' | 'rose' | 'purple' | 'slate' | 'cyan';
  dot?: boolean;
  pulse?: boolean;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'blue',
  dot = false,
  pulse = false,
  className = '',
}) => {
  const variantStyles = {
    blue: 'bg-primaryAccent/15 text-primaryAccent border-primaryAccent/30',
    purple: 'bg-secondaryAccent/15 text-secondaryAccent border-secondaryAccent/30',
    emerald: 'bg-successGreen/15 text-successGreen border-successGreen/30',
    amber: 'bg-warningAmber/15 text-warningAmber border-warningAmber/30',
    rose: 'bg-dangerRose/15 text-dangerRose border-dangerRose/30',
    slate: 'bg-surfaceElevated text-textSecondary border-cardBorder',
    cyan: 'bg-aiCyan/15 text-aiCyan border-aiCyan/30',
  };

  const dotColors = {
    blue: 'bg-primaryAccent',
    purple: 'bg-secondaryAccent',
    emerald: 'bg-successGreen',
    amber: 'bg-warningAmber',
    rose: 'bg-dangerRose',
    slate: 'bg-textMuted',
    cyan: 'bg-aiCyan',
  };

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[10px] font-mono font-bold uppercase tracking-wider rounded-md border ${variantStyles[variant]} ${className}`}>
      {dot && (
        <span className="relative flex h-2 w-2">
          {pulse && <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${dotColors[variant]}`} />}
          <span className={`relative inline-flex rounded-full h-2 w-2 ${dotColors[variant]}`} />
        </span>
      )}
      {children}
    </span>
  );
};
