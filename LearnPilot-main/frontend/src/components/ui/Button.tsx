"use client";

import React from 'react';
import { Loader2 } from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'gradient' | 'ai';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  leftIcon,
  rightIcon,
  className = '',
  disabled,
  ...props
}) => {
  const baseStyles = 'group inline-flex items-center justify-center font-medium rounded-xl transition-all duration-150 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-primaryAccent focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none select-none active:scale-[0.98] cursor-pointer min-h-[40px]';

  const sizeStyles = {
    sm: 'px-3 py-1.5 text-xs gap-1.5 min-h-[36px]',
    md: 'px-4 py-2 text-sm gap-2 min-h-[44px]',
    lg: 'px-6 py-3 text-base gap-2.5 min-h-[48px]',
  };

  const variantStyles = {
    primary: 'bg-gradient-to-r from-[#625BFF] to-[#8B6DFF] hover:from-[#564EFF] hover:to-[#7F5FFF] text-white shadow-subtle hover:shadow-indigoGlow',
    secondary: 'bg-surfaceElevated hover:bg-surfaceHover text-textPrimary border border-cardBorder hover:border-[#343746]',
    outline: 'bg-transparent border border-primaryAccent/50 text-primaryAccent hover:bg-primaryAccent/10',
    ghost: 'bg-transparent hover:bg-surfaceHover text-textSecondary hover:text-textPrimary',
    danger: 'bg-dangerRose hover:bg-rose-500 text-white shadow-subtle',
    gradient: 'bg-gradient-to-r from-primaryAccent via-secondaryAccent to-aiCyan hover:from-[#564EFF] hover:to-[#38C7B3] text-white font-semibold shadow-subtle hover:shadow-violetGlow',
    ai: 'bg-gradient-to-r from-secondaryAccent/20 via-aiCyan/20 to-aiCyan/30 border border-aiCyan/40 text-textPrimary hover:border-aiCyan/70 shadow-aiGlow',
  };

  return (
    <button
      className={`${baseStyles} ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : (
        <>
          {leftIcon && <span className="inline-flex shrink-0 transition-transform duration-150 group-hover:-translate-x-0.5">{leftIcon}</span>}
          <span>{children}</span>
          {rightIcon && <span className="inline-flex shrink-0 transition-transform duration-150 group-hover:translate-x-1">{rightIcon}</span>}
        </>
      )}
    </button>
  );
};
