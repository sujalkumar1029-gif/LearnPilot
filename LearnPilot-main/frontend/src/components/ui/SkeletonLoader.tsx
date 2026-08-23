"use client";

import React from 'react';

interface SkeletonProps {
  className?: string;
  variant?: 'text' | 'card' | 'circle';
}

export const SkeletonLoader: React.FC<SkeletonProps> = ({
  className = '',
  variant = 'text',
}) => {
  const base = 'animate-pulse bg-slate-800/80 rounded-xl';

  if (variant === 'circle') {
    return <div className={`${base} rounded-full ${className}`} />;
  }

  if (variant === 'card') {
    return (
      <div className={`p-5 border border-slate-800 rounded-2xl ${base} space-y-3 ${className}`}>
        <div className="h-4 bg-slate-700/60 rounded w-1/3" />
        <div className="h-8 bg-slate-700/40 rounded w-2/3" />
        <div className="h-12 bg-slate-700/30 rounded w-full" />
      </div>
    );
  }

  return <div className={`${base} h-4 w-full ${className}`} />;
};
