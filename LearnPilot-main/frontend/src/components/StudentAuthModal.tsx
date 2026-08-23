"use client";

import React, { useState } from 'react';
import { 
  Lock, Mail, User, ShieldCheck, KeyRound, Eye, EyeOff, 
  LogIn, UserPlus, Sparkles, AlertCircle, CheckCircle2, ArrowRight
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button } from './ui/Button';
import { Badge } from './ui/Badge';

export default function StudentAuthModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { login, registerUser } = useAuth();
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      if (isLoginMode) {
        await login(email, password);
        setSuccessMsg('Login successful! Redirecting to student cockpit...');
      } else {
        await registerUser(email, password, fullName);
        setSuccessMsg('Student account created successfully!');
      }
      setTimeout(() => {
        onClose();
      }, 800);
    } catch (err: any) {
      setErrorMsg(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-md bg-card border border-cardBorder rounded-3xl shadow-large p-6 sm:p-8 space-y-6 relative overflow-hidden transition-colors duration-250">
        
        {/* Top Decorative Glow */}
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-primaryAccent/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-aiCyan/20 rounded-full blur-3xl pointer-events-none" />

        {/* Modal Header */}
        <div className="text-center space-y-2 relative">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-primaryAccent/15 border border-primaryAccent/30 flex items-center justify-center text-primaryAccent mb-3 shadow-indigoGlow">
            <Lock className="w-6 h-6" />
          </div>
          <Badge variant="blue">Student Authentication Portal</Badge>
          <h2 className="text-2xl font-extrabold text-textPrimary tracking-tight">
            {isLoginMode ? 'Student Portal Login' : 'Create Student Account'}
          </h2>
          <p className="text-xs text-textMuted max-w-xs mx-auto">
            Enter your Email and Password to access your personalized learning GPS.
          </p>
        </div>

        {/* Mode Switcher Tabs */}
        <div className="grid grid-cols-2 p-1 bg-background border border-cardBorder rounded-2xl">
          <button
            type="button"
            onClick={() => { setIsLoginMode(true); setErrorMsg(''); }}
            className={`py-2 text-xs font-bold rounded-xl transition-all ${
              isLoginMode ? 'bg-card text-textPrimary shadow-subtle' : 'text-textMuted hover:text-textPrimary'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => { setIsLoginMode(false); setErrorMsg(''); }}
            className={`py-2 text-xs font-bold rounded-xl transition-all ${
              !isLoginMode ? 'bg-card text-textPrimary shadow-subtle' : 'text-textMuted hover:text-textPrimary'
            }`}
          >
            Register
          </button>
        </div>

        {/* Feedback Banners */}
        {errorMsg && (
          <div className="p-3.5 bg-dangerRose/15 border border-dangerRose/30 rounded-xl text-xs font-semibold text-dangerRose flex items-start gap-2 animate-fade-in">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-3.5 bg-successGreen/15 border border-successGreen/30 rounded-xl text-xs font-semibold text-successGreen flex items-start gap-2 animate-fade-in">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Form Inputs */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLoginMode && (
            <div className="space-y-1">
              <label className="text-xs font-bold text-textPrimary block">Full Name</label>
              <div className="relative">
                <User className="w-4 h-4 text-textMuted absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full bg-background border border-cardBorder rounded-xl pl-10 pr-4 py-2.5 text-xs text-textPrimary placeholder:text-textMuted focus:outline-none focus:border-primaryAccent"
                />
              </div>
            </div>
          )}

          <div className="space-y-1">
            <label className="text-xs font-bold text-textPrimary block">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-textMuted absolute left-3.5 top-3.5" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your.email@example.com"
                className="w-full bg-background border border-cardBorder rounded-xl pl-10 pr-4 py-2.5 text-xs text-textPrimary placeholder:text-textMuted focus:outline-none focus:border-primaryAccent"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-textPrimary block">Password</label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-textMuted absolute left-3.5 top-3.5" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full bg-background border border-cardBorder rounded-xl pl-10 pr-10 py-2.5 text-xs text-textPrimary placeholder:text-textMuted focus:outline-none focus:border-primaryAccent"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-3 text-textMuted hover:text-textPrimary"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <Button
            type="submit"
            variant="primary"
            className="w-full mt-2"
            isLoading={isLoading}
            leftIcon={isLoginMode ? <LogIn className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
          >
            {isLoginMode ? 'Sign In to Student Portal' : 'Complete Registration'}
          </Button>
        </form>

        {/* Close Button */}
        <div className="text-center pt-2">
          <button
            onClick={onClose}
            className="text-xs font-semibold text-textMuted hover:text-textPrimary transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
}
