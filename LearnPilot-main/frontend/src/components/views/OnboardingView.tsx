"use client";

import React, { useState } from 'react';
import { 
  Navigation, User, Mail, KeyRound, Sparkles, CheckCircle2, ArrowRight, ArrowLeft, 
  Target, Clock, Layers, ShieldCheck, AlertCircle, Cpu, Check, BookOpen
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';
import { Button } from '../ui/Button';

interface OnboardingViewProps {
  onCompleteOnboarding?: () => void;
  onNavigate?: (tab: string) => void;
}

export default function OnboardingView({ onCompleteOnboarding, onNavigate }: OnboardingViewProps) {
  const { registerUser, login, user, updateUser, refreshUser } = useAuth();

  const [step, setStep] = useState(user ? 3 : 1); // If already registered, jump to step 3

  // Step 1: Name
  const [name, setName] = useState(user?.full_name || '');

  // Step 2: Account
  const [email, setEmail] = useState(user?.email || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [accountError, setAccountError] = useState('');
  const [isCreatingAccount, setIsCreatingAccount] = useState(false);

  // Step 3: Destination
  const [destination, setDestination] = useState('AI / ML Engineer');
  const [customGoal, setCustomGoal] = useState('');

  // Step 4: Current Level
  const [currentLevel, setCurrentLevel] = useState('BEGINNER');

  // Step 5: Skills self-assessment
  const [skillAssessments, setSkillAssessments] = useState<Record<string, string>>({
    "Python": "Beginner",
    "SQL": "Not learned",
    "Git": "Not learned",
    "DSA": "Not learned",
    "Statistics": "Not learned",
    "Machine Learning": "Not learned"
  });

  // Step 6: Time Commitment
  const [timeOption, setTimeOption] = useState('30-60 min/day');
  const [dailyMinutes, setDailyMinutes] = useState(45);

  // Step 7: Learning Style
  const [selectedStyles, setSelectedStyles] = useState<string[]>(['Visual explanations', 'Practice first']);

  // Step 8: AI Processing
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingMsgIndex, setProcessingMsgIndex] = useState(0);

  const processingMessages = [
    "Analyzing your destination...",
    "Checking prerequisites...",
    "Mapping your current skills...",
    "Calculating your first milestones...",
    "Creating your personalized route..."
  ];

  const destinationCards = [
    { title: "AI / ML Engineer", desc: "Build neural networks, ML pipelines, and LLM applications.", icon: Cpu },
    { title: "Software Engineer", desc: "Master algorithms, system design, and scalable software.", icon: Target },
    { title: "Data Scientist", desc: "Analyze data, statistical modeling, and machine learning.", icon: Layers },
    { title: "Web Developer", desc: "Build modern full-stack web applications & APIs.", icon: BookOpen },
    { title: "Cybersecurity", desc: "Master network security, penetration testing, and defense.", icon: ShieldCheck },
    { title: "Cloud Engineer", desc: "Architect cloud infrastructure with Docker, K8s, and Terraform.", icon: Navigation },
    { title: "GATE / Competitive Exam", desc: "Prepare for computer science entrance exams & GATE.", icon: Sparkles },
    { title: "College / Academic Success", desc: "Excel in CS coursework, labs, and semester exams.", icon: CheckCircle2 },
    { title: "Custom Goal", desc: "Define your own specific career or learning milestone.", icon: Target }
  ];

  const skillListForDestination = [
    "Python", "Java", "C++", "JavaScript", "SQL", "DSA", "Statistics", "Machine Learning", "Deep Learning", "Git", "Linux"
  ];

  const levelOptions = [
    { title: "BEGINNER", desc: "I am starting from scratch." },
    { title: "FOUNDATION", desc: "I know the basics." },
    { title: "INTERMEDIATE", desc: "I can solve practical problems." },
    { title: "ADVANCED", desc: "I already build projects." },
    { title: "NOT SURE", desc: "Let LearnPilot assess me." }
  ];

  const timeOptions = [
    { title: "15–30 min/day", minutes: 20 },
    { title: "30–60 min/day", minutes: 45 },
    { title: "1–2 hours/day", minutes: 90 },
    { title: "2–4 hours/day", minutes: 180 },
    { title: "4+ hours/day", minutes: 270 }
  ];

  const styleOptions = [
    "Visual explanations",
    "Practice first",
    "Step-by-step teaching",
    "Projects",
    "Quizzes",
    "Coding challenges",
    "Mixed"
  ];

  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setAccountError('');

    if (!email || !email.includes('@')) {
      setAccountError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setAccountError('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setAccountError('Passwords do not match.');
      return;
    }

    setIsCreatingAccount(true);
    try {
      await registerUser(email, password, name);
      setStep(3);
    } catch (err: any) {
      setAccountError(err.message || 'Registration failed.');
    } finally {
      setIsCreatingAccount(false);
    }
  };

  const toggleStyle = (style: string) => {
    if (selectedStyles.includes(style)) {
      setSelectedStyles(selectedStyles.filter((s) => s !== style));
    } else {
      setSelectedStyles([...selectedStyles, style]);
    }
  };

  const handleGenerateRoute = async () => {
    setStep(8);
    setIsProcessing(true);

    const targetGoal = destination === 'Custom Goal' ? (customGoal || 'Custom Learning Goal') : destination;
    const knownSkillsList = Object.entries(skillAssessments)
      .filter(([_, lvl]) => lvl !== 'Not learned')
      .map(([sk, lvl]) => `${sk} (${lvl})`);

    let msgIdx = 0;
    const interval = setInterval(() => {
      msgIdx++;
      if (msgIdx < processingMessages.length) {
        setProcessingMsgIndex(msgIdx);
      } else {
        clearInterval(interval);
      }
    }, 250);

    try {
      await api.updateProfile({
        destination: targetGoal,
        target_role: targetGoal,
        current_level: currentLevel,
        daily_learning_minutes: dailyMinutes,
        learning_style_json: selectedStyles,
        current_skills_json: knownSkillsList,
        onboarding_completed: true
      });

      // Force route generation
      await api.getCurrentRoadmap().catch(() => null);

      updateUser({
        onboarding_completed: true,
        destination: targetGoal,
        target_role: targetGoal
      });

      refreshUser().catch(() => null);

      setTimeout(() => {
        setIsProcessing(false);
        if (onCompleteOnboarding) onCompleteOnboarding();
        else if (onNavigate) onNavigate('dashboard');
      }, 800);

    } catch (e) {
      console.error(e);
      updateUser({
        onboarding_completed: true,
        destination: targetGoal,
        target_role: targetGoal
      });
      setIsProcessing(false);
      if (onCompleteOnboarding) onCompleteOnboarding();
      else if (onNavigate) onNavigate('dashboard');
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-4 sm:p-6 select-none animate-page-enter">
      <div className="w-full max-w-2xl bg-card border border-cardBorder rounded-3xl shadow-large p-6 sm:p-10 space-y-6 relative overflow-hidden transition-colors duration-250">
        
        {/* Glow Effects */}
        <div className="absolute -top-24 -right-24 w-60 h-60 bg-primaryAccent/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-60 h-60 bg-aiCyan/15 rounded-full blur-3xl pointer-events-none" />

        {/* Progress Header */}
        <div className="flex items-center justify-between pb-4 border-b border-cardBorder">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-xl bg-primaryAccent/20 text-primaryAccent flex items-center justify-center font-bold text-xs">
              <Navigation className="w-4 h-4" />
            </div>
            <span className="text-xs font-mono font-bold text-textMuted uppercase tracking-wider">
              SETTING UP YOUR LEARNING GPS
            </span>
          </div>
          <div className="text-xs font-mono font-bold text-primaryAccent">
            STEP {step} OF 8
          </div>
        </div>

        {/* STEP 1: WELCOME */}
        {step === 1 && (
          <div className="space-y-6 animate-fade-in">
            <div className="space-y-2">
              <h2 className="text-2xl font-black text-textPrimary tracking-tight">WELCOME TO LEARNPILOT</h2>
              <p className="text-xs text-textSecondary">
                Let's build your personal learning route tailored specifically to your goals and skills.
              </p>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-textPrimary block">What should we call you?</label>
              <div className="relative">
                <User className="w-4 h-4 text-textMuted absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full bg-background border border-cardBorder rounded-xl pl-10 pr-4 py-3 text-xs text-textPrimary placeholder:text-textMuted focus:outline-none focus:border-primaryAccent transition-colors"
                />
              </div>
            </div>

            <div className="pt-4 flex justify-end">
              <Button
                variant="primary"
                disabled={!name.trim()}
                onClick={() => setStep(2)}
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                CONTINUE
              </Button>
            </div>
          </div>
        )}

        {/* STEP 2: ACCOUNT */}
        {step === 2 && (
          <form onSubmit={handleCreateAccount} className="space-y-5 animate-fade-in">
            <div className="space-y-1">
              <h2 className="text-2xl font-black text-textPrimary tracking-tight">CREATE YOUR ACCOUNT</h2>
              <p className="text-xs text-textSecondary">
                Save your progress and access your personalized learning cockpit anywhere.
              </p>
            </div>

            {accountError && (
              <div className="p-3 bg-dangerRose/15 border border-dangerRose/30 rounded-xl text-xs font-semibold text-dangerRose flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{accountError}</span>
              </div>
            )}

            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-bold text-textPrimary block">Email</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-textMuted absolute left-3.5 top-3.5" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="yourname@example.com"
                    className="w-full bg-background border border-cardBorder rounded-xl pl-10 pr-4 py-2.5 text-xs text-textPrimary placeholder:text-textMuted focus:outline-none focus:border-primaryAccent"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-textPrimary block">Password</label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-textMuted absolute left-3.5 top-3.5" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full bg-background border border-cardBorder rounded-xl pl-10 pr-4 py-2.5 text-xs text-textPrimary focus:outline-none focus:border-primaryAccent"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-textPrimary block">Confirm Password</label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-textMuted absolute left-3.5 top-3.5" />
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full bg-background border border-cardBorder rounded-xl pl-10 pr-4 py-2.5 text-xs text-textPrimary focus:outline-none focus:border-primaryAccent"
                  />
                </div>
              </div>
            </div>

            <div className="pt-2 flex justify-between items-center">
              <Button variant="ghost" size="sm" onClick={() => setStep(1)} leftIcon={<ArrowLeft className="w-4 h-4" />}>
                Back
              </Button>
              <Button type="submit" variant="primary" isLoading={isCreatingAccount} rightIcon={<ArrowRight className="w-4 h-4" />}>
                CREATE ACCOUNT
              </Button>
            </div>
          </form>
        )}

        {/* STEP 3: DESTINATION */}
        {step === 3 && (
          <div className="space-y-5 animate-fade-in">
            <div className="space-y-1">
              <h2 className="text-2xl font-black text-textPrimary tracking-tight">WHERE ARE YOU HEADED?</h2>
              <p className="text-xs text-textSecondary">Select your primary career or learning destination.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 max-h-[320px] overflow-y-auto pr-1">
              {destinationCards.map((card) => {
                const Icon = card.icon;
                const isSelected = destination === card.title;
                return (
                  <button
                    key={card.title}
                    onClick={() => setDestination(card.title)}
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-primaryAccent/15 border-primaryAccent text-textPrimary shadow-indigoGlow'
                        : 'bg-background border-cardBorder text-textMuted hover:text-textPrimary hover:bg-surfaceHover'
                    }`}
                  >
                    <Icon className={`w-4 h-4 mb-1.5 ${isSelected ? 'text-primaryAccent' : 'text-textMuted'}`} />
                    <div className="text-xs font-bold text-textPrimary">{card.title}</div>
                    <div className="text-[10px] text-textMuted mt-0.5 leading-snug">{card.desc}</div>
                  </button>
                );
              })}
            </div>

            {destination === 'Custom Goal' && (
              <div className="space-y-1 pt-1 animate-fade-in">
                <label className="text-xs font-bold text-textPrimary block">Specify Your Custom Goal:</label>
                <input
                  type="text"
                  value={customGoal}
                  onChange={(e) => setCustomGoal(e.target.value)}
                  placeholder="e.g. I want to become an AI Engineer"
                  className="w-full bg-background border border-cardBorder rounded-xl px-4 py-2.5 text-xs text-textPrimary focus:outline-none focus:border-primaryAccent"
                />
              </div>
            )}

            <div className="pt-2 flex justify-between">
              <Button variant="ghost" size="sm" onClick={() => setStep(2)} leftIcon={<ArrowLeft className="w-4 h-4" />}>
                Back
              </Button>
              <Button variant="primary" onClick={() => setStep(4)} rightIcon={<ArrowRight className="w-4 h-4" />}>
                CONTINUE
              </Button>
            </div>
          </div>
        )}

        {/* STEP 4: CURRENT LEVEL */}
        {step === 4 && (
          <div className="space-y-5 animate-fade-in">
            <div className="space-y-1">
              <h2 className="text-2xl font-black text-textPrimary tracking-tight">WHERE ARE YOU RIGHT NOW?</h2>
              <p className="text-xs text-textSecondary">Select your current overall experience level.</p>
            </div>

            <div className="space-y-2.5">
              {levelOptions.map((opt) => {
                const isSelected = currentLevel === opt.title;
                return (
                  <button
                    key={opt.title}
                    onClick={() => setCurrentLevel(opt.title)}
                    className={`w-full p-3.5 rounded-2xl border text-left transition-all flex items-center justify-between cursor-pointer ${
                      isSelected
                        ? 'bg-primaryAccent/15 border-primaryAccent text-textPrimary shadow-indigoGlow font-bold'
                        : 'bg-background border-cardBorder text-textMuted hover:text-textPrimary hover:bg-surfaceHover'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-bold text-textPrimary">{opt.title}</div>
                      <div className="text-[11px] text-textSecondary mt-0.5">{opt.desc}</div>
                    </div>
                    {isSelected && <Check className="w-4 h-4 text-primaryAccent shrink-0" />}
                  </button>
                );
              })}
            </div>

            <div className="pt-2 flex justify-between">
              <Button variant="ghost" size="sm" onClick={() => setStep(3)} leftIcon={<ArrowLeft className="w-4 h-4" />}>
                Back
              </Button>
              <Button variant="primary" onClick={() => setStep(5)} rightIcon={<ArrowRight className="w-4 h-4" />}>
                CONTINUE
              </Button>
            </div>
          </div>
        )}

        {/* STEP 5: SKILLS */}
        {step === 5 && (
          <div className="space-y-5 animate-fade-in">
            <div className="space-y-1">
              <h2 className="text-2xl font-black text-textPrimary tracking-tight">WHAT DO YOU ALREADY KNOW?</h2>
              <p className="text-xs text-textSecondary">Self-assess your starting knowledge. Do not assume mastery.</p>
            </div>

            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
              {skillListForDestination.map((sk) => {
                const currentVal = skillAssessments[sk] || 'Not learned';
                return (
                  <div key={sk} className="p-3 bg-background border border-cardBorder rounded-xl flex items-center justify-between gap-3">
                    <span className="text-xs font-bold text-textPrimary">{sk}</span>
                    <div className="flex gap-1">
                      {['Not learned', 'Beginner', 'Intermediate', 'Advanced'].map((lvl) => (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => setSkillAssessments({ ...skillAssessments, [sk]: lvl })}
                          className={`px-2.5 py-1 text-[10px] font-bold rounded-lg border transition-all cursor-pointer ${
                            currentVal === lvl
                              ? 'bg-primaryAccent text-white border-primaryAccent shadow-subtle'
                              : 'bg-surfaceElevated border-cardBorder text-textMuted hover:text-textPrimary'
                          }`}
                        >
                          {lvl}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-2 flex justify-between">
              <Button variant="ghost" size="sm" onClick={() => setStep(4)} leftIcon={<ArrowLeft className="w-4 h-4" />}>
                Back
              </Button>
              <Button variant="primary" onClick={() => setStep(6)} rightIcon={<ArrowRight className="w-4 h-4" />}>
                CONTINUE
              </Button>
            </div>
          </div>
        )}

        {/* STEP 6: TIME COMMITMENT */}
        {step === 6 && (
          <div className="space-y-5 animate-fade-in">
            <div className="space-y-1">
              <h2 className="text-2xl font-black text-textPrimary tracking-tight">HOW MUCH TIME CAN YOU LEARN?</h2>
              <p className="text-xs text-textSecondary">This will directly influence your personalized route pace.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {timeOptions.map((t) => {
                const isSelected = timeOption === t.title;
                return (
                  <button
                    key={t.title}
                    onClick={() => {
                      setTimeOption(t.title);
                      setDailyMinutes(t.minutes);
                    }}
                    className={`p-4 rounded-2xl border text-left transition-all flex items-center justify-between cursor-pointer ${
                      isSelected
                        ? 'bg-primaryAccent/15 border-primaryAccent text-textPrimary shadow-indigoGlow font-bold'
                        : 'bg-background border-cardBorder text-textMuted hover:text-textPrimary hover:bg-surfaceHover'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Clock className={`w-4 h-4 ${isSelected ? 'text-primaryAccent' : 'text-textMuted'}`} />
                      <span className="text-xs font-bold">{t.title}</span>
                    </div>
                    {isSelected && <Check className="w-4 h-4 text-primaryAccent" />}
                  </button>
                );
              })}
            </div>

            <div className="pt-2 flex justify-between">
              <Button variant="ghost" size="sm" onClick={() => setStep(5)} leftIcon={<ArrowLeft className="w-4 h-4" />}>
                Back
              </Button>
              <Button variant="primary" onClick={() => setStep(7)} rightIcon={<ArrowRight className="w-4 h-4" />}>
                CONTINUE
              </Button>
            </div>
          </div>
        )}

        {/* STEP 7: LEARNING STYLE */}
        {step === 7 && (
          <div className="space-y-5 animate-fade-in">
            <div className="space-y-1">
              <h2 className="text-2xl font-black text-textPrimary tracking-tight">HOW DO YOU LEARN BEST?</h2>
              <p className="text-xs text-textSecondary">Select all methods that suit your style (Multi-select allowed).</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {styleOptions.map((st) => {
                const isSelected = selectedStyles.includes(st);
                return (
                  <button
                    key={st}
                    onClick={() => toggleStyle(st)}
                    className={`p-3.5 rounded-2xl border text-left transition-all flex items-center justify-between cursor-pointer ${
                      isSelected
                        ? 'bg-primaryAccent/15 border-primaryAccent text-textPrimary shadow-indigoGlow font-bold'
                        : 'bg-background border-cardBorder text-textMuted hover:text-textPrimary hover:bg-surfaceHover'
                    }`}
                  >
                    <span className="text-xs font-bold">{st}</span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-primaryAccent shrink-0" />}
                  </button>
                );
              })}
            </div>

            <div className="pt-2 flex justify-between">
              <Button variant="ghost" size="sm" onClick={() => setStep(6)} leftIcon={<ArrowLeft className="w-4 h-4" />}>
                Back
              </Button>
              <Button variant="primary" onClick={handleGenerateRoute} rightIcon={<Sparkles className="w-4 h-4" />}>
                BUILD MY ROUTE
              </Button>
            </div>
          </div>
        )}

        {/* STEP 8: AI ROUTE GENERATION ANIMATION */}
        {step === 8 && (
          <div className="py-12 text-center space-y-6 animate-fade-in">
            <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-tr from-primaryAccent via-secondaryAccent to-aiCyan p-0.5 shadow-indigoGlow animate-pulse">
              <div className="w-full h-full bg-card rounded-[22px] flex items-center justify-center">
                <Navigation className="w-10 h-10 text-primaryAccent animate-spin" style={{ animationDuration: '6s' }} />
              </div>
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl font-black text-textPrimary tracking-tight">BUILDING YOUR LEARNING ROUTE...</h2>
              <p className="text-sm font-mono font-bold text-aiCyan animate-pulse">
                {processingMessages[processingMsgIndex]}
              </p>
            </div>

            <div className="w-full bg-background h-2 rounded-full overflow-hidden border border-cardBorder max-w-sm mx-auto">
              <div 
                className="h-full bg-gradient-to-r from-primaryAccent via-secondaryAccent to-successGreen rounded-full transition-all duration-300"
                style={{ width: `${((processingMsgIndex + 1) / processingMessages.length) * 100}%` }}
              />
            </div>

            <div className="pt-4">
              <Button
                variant="primary"
                onClick={() => {
                  updateUser({ onboarding_completed: true });
                  if (onCompleteOnboarding) onCompleteOnboarding();
                  else if (onNavigate) onNavigate('dashboard');
                }}
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                ENTER DASHBOARD NOW
              </Button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
