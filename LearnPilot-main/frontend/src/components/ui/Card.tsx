"use client";

import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  gradientBorder?: boolean;
  glow?: boolean;
  onClick?: () => void;
}

export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  gradientBorder = false,
  glow = false,
  onClick,
}) => {
  const baseCard = `bg-card border border-cardBorder rounded-2xl p-5 shadow-subtle transition-all duration-180 ease-smooth ${
    onClick ? 'cursor-pointer hover:bg-surfaceHover hover:border-primaryAccent/45 hover:-translate-y-0.5 hover:shadow-medium active:scale-[0.995]' : ''
  }`;

  const glowStyles = glow ? 'shadow-indigoGlow border-primaryAccent/40' : '';
  const gradientStyles = gradientBorder ? 'relative before:absolute before:-inset-[1px] before:bg-gradient-to-r before:from-primaryAccent/40 before:via-secondaryAccent/30 before:to-aiCyan/40 before:rounded-2xl before:-z-10' : '';

  return (
    <div className={`${baseCard} ${glowStyles} ${gradientStyles} ${className}`} onClick={onClick}>
      {children}
    </div>
  );
};

export const CardHeader: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div className={`flex items-center justify-between pb-3.5 border-b border-cardBorder mb-4 ${className}`}>
    {children}
  </div>
);

export const CardTitle: React.FC<{ children: React.ReactNode; icon?: React.ReactNode; className?: string }> = ({ children, icon, className = '' }) => (
  <h3 className={`text-base font-extrabold text-textPrimary flex items-center gap-2 tracking-tight ${className}`}>
    {icon && <span className="text-primaryAccent shrink-0">{icon}</span>}
    {children}
  </h3>
);

export const CardDescription: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <p className={`text-xs text-textSecondary mt-0.5 ${className}`}>{children}</p>
);

export const CardContent: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div className={className}>{children}</div>
);
