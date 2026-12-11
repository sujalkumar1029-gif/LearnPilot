"use client";

import React, { useState } from 'react';
import { 
  Sparkles, CheckCircle2, ArrowRight, ArrowLeft, Target, GraduationCap, 
  BookOpen, Clock, Layers, Check, Rocket, User
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';

interface OnboardingViewProps {
  onCompleteOnboarding?: () => void;
  onNavigate?: (tab: string) => void;
}

export default function OnboardingView({ onCompleteOnboarding, onNavigate }: OnboardingViewProps) {
  const { user, refreshUser } = useAuth();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  // Step 1: Welcome / Name
  const [fullName, setFullName] = useState(user?.full_name || '');

  // Step 2: Education
  const [degree, setDegree] = useState('B.Tech Computer Science');
  const [college, setCollege] = useState('Computer Science Institute');
  const [branch, setBranch] = useState('Computer Science & Engineering');
  const [currentYear, setCurrentYear] = useState('3rd Year');
  const [currentSemester, setCurrentSemester] = useState('6th Semester');

  // Step 3: Goals
  const [selectedGoals, setSelectedGoals] = useState<string[]>(['Placement', 'AI/ML']);

  // Step 4: Current Skills
  const [selectedSkills, setSelectedSkills] = useState<string[]>(['Python', 'SQL', 'DSA']);

  // Step 5: Learning Preferences
  const [dailyHours, setDailyHours] = useState<number>(3.0);
  const [preferredLanguage, setPreferredLanguage] = useState('English');
  const [learningPace, setLearningPace] = useState('Normal');
  const [explanationStyle, setExplanationStyle] = useState('Example-based');

  // Step 6: Career Goal
  const [targetCareer, setTargetCareer] = useState('AI/ML Engineer');

  const toggleGoal = (goal: string) => {
    if (selectedGoals.includes(goal)) {
      setSelectedGoals(selectedGoals.filter(g => g !== goal));
    } else {
      setSelectedGoals([...selectedGoals, goal]);
    }
  };

  const toggleSkill = (skill: string) => {
    if (selectedSkills.includes(skill)) {
      setSelectedSkills(selectedSkills.filter(s => s !== skill));
    } else {
      setSelectedSkills([...selectedSkills, skill]);
    }
  };

  const handleFinishOnboarding = async () => {
    setLoading(true);
    try {
      await api.submitOnboardingWizard({
        full_name: fullName || user?.full_name || 'Student',
        degree,
        college,
        branch,
        current_year: currentYear,
        current_semester: currentSemester,
        goals: selectedGoals,
        current_skills: selectedSkills,
        daily_study_hours: dailyHours,
        preferred_language: preferredLanguage,
        learning_pace: learningPace,
        explanation_style: explanationStyle,
        target_career: targetCareer,
      });

      await refreshUser();
      if (onCompleteOnboarding) onCompleteOnboarding();
      if (onNavigate) onNavigate('dashboard');
    } catch (err) {
      console.error("Failed to complete onboarding:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-6 select-none animate-fade-in">
      <div className="w-full max-w-2xl bg-surface border border-cardBorder rounded-3xl shadow-large p-8 space-y-6">
        {/* Progress Bar Header */}
        <div className="space-y-2">
          <div className="flex justify-between items-center text-xs font-mono">
            <span className="text-textMuted uppercase font-bold">Cockpit Setup • Step {step} of 7</span>
            <span className="text-primaryAccent font-bold">{Math.round((step / 7) * 100)}%</span>
          </div>
          <div className="h-1.5 w-full bg-background rounded-full overflow-hidden border border-cardBorder">
            <div 
              className="h-full bg-gradient-to-r from-primaryAccent via-secondaryAccent to-successGreen transition-all duration-300"
              style={{ width: `${(step / 7) * 100}%` }}
            />
          </div>
        </div>

        {/* STEP 1: WELCOME */}
        {step === 1 && (
          <div className="space-y-6 animate-fade-in">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-primaryAccent/15 text-primaryAccent border border-primaryAccent/30 rounded-xl text-xs font-mono font-bold">
                <Rocket className="w-4 h-4 text-warningAmber" /> Welcome to LearnPilot 🚀
              </div>
              <h1 className="text-2xl font-black text-textPrimary tracking-tight">Let's build your personal learning cockpit</h1>
              <p className="text-xs text-textMuted">What is your full name?</p>
            </div>

            <div>
              <label className="text-xs font-mono text-textMuted uppercase font-bold">Your Name</label>
              <div className="mt-1 relative">
                <User className="w-4 h-4 text-textMuted absolute left-3 top-3" />
                <input
                  type="text"
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  placeholder="Suraj Kumar"
                  className="w-full pl-9 pr-4 py-2.5 bg-surfaceElevated border border-cardBorder rounded-xl text-xs text-textPrimary outline-none focus:border-primaryAccent"
                />
              </div>
            </div>

            <button
              onClick={() => setStep(2)}
              disabled={!fullName.trim()}
              className="w-full py-3 bg-primaryAccent text-white text-xs font-bold rounded-xl shadow-indigoGlow hover:opacity-90 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <span>Continue</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* STEP 2: EDUCATION */}
        {step === 2 && (
          <div className="space-y-6 animate-fade-in">
            <div className="space-y-1">
              <h2 className="text-xl font-black text-textPrimary">Education Details</h2>
              <p className="text-xs text-textMuted font-mono">Specify your academic credentials</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="font-mono text-textMuted uppercase font-bold">Degree</label>
                <input
                  type="text"
                  value={degree}
                  onChange={e => setDegree(e.target.value)}
                  className="w-full mt-1 px-3 py-2 bg-surfaceElevated border border-cardBorder rounded-xl text-textPrimary outline-none focus:border-primaryAccent"
                />
              </div>
              <div>
                <label className="font-mono text-textMuted uppercase font-bold">College / University</label>
                <input
                  type="text"
                  value={college}
                  onChange={e => setCollege(e.target.value)}
                  className="w-full mt-1 px-3 py-2 bg-surfaceElevated border border-cardBorder rounded-xl text-textPrimary outline-none focus:border-primaryAccent"
                />
              </div>
              <div>
                <label className="font-mono text-textMuted uppercase font-bold">Branch / Specialization</label>
                <input
                  type="text"
                  value={branch}
                  onChange={e => setBranch(e.target.value)}
                  className="w-full mt-1 px-3 py-2 bg-surfaceElevated border border-cardBorder rounded-xl text-textPrimary outline-none focus:border-primaryAccent"
                />
              </div>
              <div>
                <label className="font-mono text-textMuted uppercase font-bold">Current Year</label>
                <input
                  type="text"
                  value={currentYear}
                  onChange={e => setCurrentYear(e.target.value)}
                  className="w-full mt-1 px-3 py-2 bg-surfaceElevated border border-cardBorder rounded-xl text-textPrimary outline-none focus:border-primaryAccent"
                />
              </div>
            </div>

            <div className="flex justify-between pt-2">
              <button onClick={() => setStep(1)} className="px-4 py-2 text-xs text-textMuted hover:text-textPrimary font-mono">Back</button>
              <button onClick={() => setStep(3)} className="px-5 py-2.5 bg-primaryAccent text-white text-xs font-bold rounded-xl shadow-indigoGlow flex items-center gap-2">
                <span>Continue</span> <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: GOALS */}
        {step === 3 && (
          <div className="space-y-6 animate-fade-in">
            <div className="space-y-1">
              <h2 className="text-xl font-black text-textPrimary">Primary Academic & Career Goals</h2>
              <p className="text-xs text-textMuted font-mono">Select all that apply</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {['Placement', 'GATE', 'Competitive Programming', 'AI/ML', 'Higher Studies', 'Other'].map(g => (
                <button
                  key={g}
                  type="button"
                  onClick={() => toggleGoal(g)}
                  className={`p-3 rounded-2xl border text-xs font-bold text-left transition-all cursor-pointer ${
                    selectedGoals.includes(g) ? 'bg-primaryAccent/15 border-primaryAccent text-primaryAccent' : 'bg-surfaceElevated border-cardBorder text-textSecondary'
                  }`}
                >
                  {selectedGoals.includes(g) ? '✓ ' : '+ '} {g}
                </button>
              ))}
            </div>

            <div className="flex justify-between pt-2">
              <button onClick={() => setStep(2)} className="px-4 py-2 text-xs text-textMuted hover:text-textPrimary font-mono">Back</button>
              <button onClick={() => setStep(4)} className="px-5 py-2.5 bg-primaryAccent text-white text-xs font-bold rounded-xl shadow-indigoGlow flex items-center gap-2">
                <span>Continue</span> <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: SKILLS */}
        {step === 4 && (
          <div className="space-y-6 animate-fade-in">
            <div className="space-y-1">
              <h2 className="text-xl font-black text-textPrimary">Select Your Current Skills</h2>
              <p className="text-xs text-textMuted font-mono">Which tools and subjects do you already know?</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {['Python', 'DSA', 'SQL', 'NumPy/Pandas', 'Statistics', 'Linear Algebra', 'Machine Learning', 'Deep Learning', 'Git', 'Docker'].map(s => (
                <button
                  key={s}
                  type="button"
                  onClick={() => toggleSkill(s)}
                  className={`p-2.5 rounded-xl border text-xs font-bold text-center transition-all cursor-pointer ${
                    selectedSkills.includes(s) ? 'bg-successGreen/15 border-successGreen text-successGreen' : 'bg-surfaceElevated border-cardBorder text-textSecondary'
                  }`}
                >
                  {selectedSkills.includes(s) ? '✓ ' : ''} {s}
                </button>
              ))}
            </div>

            <div className="flex justify-between pt-2">
              <button onClick={() => setStep(3)} className="px-4 py-2 text-xs text-textMuted hover:text-textPrimary font-mono">Back</button>
              <button onClick={() => setStep(5)} className="px-5 py-2.5 bg-primaryAccent text-white text-xs font-bold rounded-xl shadow-indigoGlow flex items-center gap-2">
                <span>Continue</span> <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 5: LEARNING PREFERENCES */}
        {step === 5 && (
          <div className="space-y-6 animate-fade-in">
            <div className="space-y-1">
              <h2 className="text-xl font-black text-textPrimary">Learning Preferences</h2>
              <p className="text-xs text-textMuted font-mono">Help us tailor your daily learning routine</p>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="font-mono text-textMuted uppercase font-bold">Daily Study Target (Hours)</label>
                <input
                  type="number"
                  step="0.5"
                  value={dailyHours}
                  onChange={e => setDailyHours(parseFloat(e.target.value))}
                  className="w-full mt-1 px-3 py-2 bg-surfaceElevated border border-cardBorder rounded-xl text-textPrimary outline-none focus:border-primaryAccent"
                />
              </div>

              <div>
                <label className="font-mono text-textMuted uppercase font-bold">Preferred Language</label>
                <select
                  value={preferredLanguage}
                  onChange={e => setPreferredLanguage(e.target.value)}
                  className="w-full mt-1 px-3 py-2 bg-surfaceElevated border border-cardBorder rounded-xl text-textPrimary outline-none focus:border-primaryAccent"
                >
                  <option value="English">English</option>
                  <option value="Hindi">Hindi</option>
                  <option value="Hinglish">Hinglish</option>
                </select>
              </div>

              <div>
                <label className="font-mono text-textMuted uppercase font-bold">Explanation Style</label>
                <select
                  value={explanationStyle}
                  onChange={e => setExplanationStyle(e.target.value)}
                  className="w-full mt-1 px-3 py-2 bg-surfaceElevated border border-cardBorder rounded-xl text-textPrimary outline-none focus:border-primaryAccent"
                >
                  <option value="Example-based">Example-based (Practical code samples)</option>
                  <option value="Short">Short (Concise points)</option>
                  <option value="Detailed">Detailed (In-depth analysis)</option>
                </select>
              </div>
            </div>

            <div className="flex justify-between pt-2">
              <button onClick={() => setStep(4)} className="px-4 py-2 text-xs text-textMuted hover:text-textPrimary font-mono">Back</button>
              <button onClick={() => setStep(6)} className="px-5 py-2.5 bg-primaryAccent text-white text-xs font-bold rounded-xl shadow-indigoGlow flex items-center gap-2">
                <span>Continue</span> <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 6: CAREER GOAL */}
        {step === 6 && (
          <div className="space-y-6 animate-fade-in">
            <div className="space-y-1">
              <h2 className="text-xl font-black text-textPrimary">Target Career Goal</h2>
              <p className="text-xs text-textMuted font-mono">Where do you want to reach?</p>
            </div>

            <div>
              <label className="font-mono text-textMuted uppercase font-bold text-xs">Target Career Role</label>
              <input
                type="text"
                value={targetCareer}
                onChange={e => setTargetCareer(e.target.value)}
                placeholder="e.g. AI/ML Engineer, Full Stack Developer, Data Scientist"
                className="w-full mt-1 px-4 py-3 bg-surfaceElevated border border-cardBorder rounded-xl text-xs text-textPrimary font-bold outline-none focus:border-primaryAccent"
              />
            </div>

            <div className="flex justify-between pt-2">
              <button onClick={() => setStep(5)} className="px-4 py-2 text-xs text-textMuted hover:text-textPrimary font-mono">Back</button>
              <button onClick={() => setStep(7)} className="px-5 py-2.5 bg-primaryAccent text-white text-xs font-bold rounded-xl shadow-indigoGlow flex items-center gap-2">
                <span>Finish Setup</span> <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 7: FINISH */}
        {step === 7 && (
          <div className="space-y-6 text-center animate-fade-in">
            <div className="w-16 h-16 rounded-full bg-successGreen/20 text-successGreen flex items-center justify-center mx-auto shadow-subtle">
              <Rocket className="w-8 h-8 animate-bounce" />
            </div>

            <div className="space-y-2">
              <h1 className="text-2xl font-black text-textPrimary">You're ready, {fullName || 'Pilot'}! 🚀</h1>
              <p className="text-xs text-textMuted font-mono">Your personalized LearnPilot cockpit has been constructed.</p>
            </div>

            <button
              onClick={handleFinishOnboarding}
              disabled={loading}
              className="w-full py-3.5 bg-primaryAccent text-white text-sm font-black rounded-xl shadow-indigoGlow hover:opacity-90 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{loading ? 'Entering Cockpit...' : 'Enter My Cockpit'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
