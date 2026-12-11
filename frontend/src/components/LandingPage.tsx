"use client";

import React from 'react';
import { Compass, Navigation, ArrowRight, Shield, Sparkles, LogIn } from 'lucide-react';
import { Button } from './ui/Button';

interface LandingPageProps {
  onGetStarted: () => void;
  onSignIn: () => void;
}

export default function LandingPage({ onGetStarted, onSignIn }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-background text-textPrimary flex flex-col justify-between relative overflow-hidden select-none">
      {/* Background Decorative Glows */}
      <div className="absolute -top-40 -left-40 w-[600px] h-[600px] bg-primaryAccent/15 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute top-1/3 -right-40 w-[500px] h-[500px] bg-secondaryAccent/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute -bottom-40 left-1/3 w-[600px] h-[600px] bg-aiCyan/10 rounded-full blur-[140px] pointer-events-none" />

      {/* Header Bar */}
      <header className="p-6 max-w-7xl mx-auto w-full flex justify-between items-center z-10">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-primaryAccent via-secondaryAccent to-aiCyan flex items-center justify-center text-white shadow-indigoGlow">
            <Compass className="w-5 h-5 animate-spin" style={{ animationDuration: '20s' }} />
          </div>
          <div>
            <span className="font-black text-xl tracking-wider text-textPrimary">LEARNPILOT</span>
            <span className="ml-2 text-[10px] font-extrabold uppercase px-2 py-0.5 bg-primaryAccent/20 text-primaryAccent border border-primaryAccent/30 rounded-md">4.0</span>
          </div>
        </div>

        <button
          onClick={onSignIn}
          className="flex items-center gap-2 px-4 py-2 bg-surfaceElevated hover:bg-surfaceHover border border-cardBorder text-textSecondary hover:text-textPrimary rounded-xl text-xs font-bold transition-all cursor-pointer"
        >
          <LogIn className="w-4 h-4 text-primaryAccent" />
          <span>Sign In</span>
        </button>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center text-center px-6 py-12 max-w-4xl mx-auto z-10 space-y-8 animate-page-enter">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-surfaceElevated border border-cardBorder rounded-full text-xs font-mono font-bold text-primaryAccent shadow-subtle">
          <Navigation className="w-3.5 h-3.5 fill-primaryAccent" />
          <span>REAL-TIME ADAPTIVE LEARNING GPS</span>
        </div>

        <div className="space-y-4">
          <h1 className="text-5xl sm:text-7xl font-black text-textPrimary tracking-tight leading-tight">
            LEARNPILOT
          </h1>
          <p className="text-xl sm:text-2xl font-bold text-aiCyan tracking-wide">
            Your AI Learning GPS
          </p>
        </div>

        <p className="text-base sm:text-lg text-textSecondary max-w-xl font-medium leading-relaxed">
          Learn smarter. Navigate your goals. Reach your destination.
        </p>

        <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4 w-full max-w-md">
          <button
            onClick={onGetStarted}
            className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-primaryAccent via-indigo-600 to-secondaryAccent hover:opacity-95 text-white font-extrabold text-base rounded-2xl shadow-indigoGlow flex items-center justify-center gap-3 group transition-all cursor-pointer"
          >
            <span>GET STARTED</span>
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        <div className="pt-6 flex items-center justify-center gap-2 text-xs text-textMuted font-medium">
          <span>Already have an account?</span>
          <button
            onClick={onSignIn}
            className="text-primaryAccent font-bold hover:underline cursor-pointer"
          >
            Sign In
          </button>
        </div>
      </main>

      {/* Minimal Footer */}
      <footer className="p-6 text-center text-xs text-textMuted font-mono z-10">
        LEARNPILOT 4.0 • Zero Demo Data • Fully Dynamic AI Learning System
      </footer>
    </div>
  );
}
