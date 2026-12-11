"use client";

import React, { useState, useEffect } from 'react';
import { 
  Sliders, Moon, Sun, Monitor, Shield, Key, Smartphone, Download, 
  Trash2, Save, Check, AlertTriangle, Sparkles, RefreshCw, Lock
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { api } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';

interface SettingsViewProps {
  initialTab?: 'appearance' | 'ai' | 'security' | 'my-data';
}

export default function SettingsView({ initialTab = 'appearance' }: SettingsViewProps) {
  const { theme, setTheme } = useTheme();
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<'appearance' | 'ai' | 'security' | 'my-data'>(initialTab);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // AI Preferences state
  const [aiForm, setAiForm] = useState({
    learning_pace: 'Normal',
    difficulty: 'Intermediate',
    explanation_style: 'Example-based',
    language: 'English',
    personalized_recommendations: true,
    weak_topic_detection: true,
    daily_planning: true,
    ai_study_assistant: true,
    exam_mode: false,
    career_recommendations: true,
  });

  // Password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Sessions & Data state
  const [sessions, setSessions] = useState<any[]>([]);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');

  useEffect(() => {
    fetchSettingsData();
  }, []);

  const fetchSettingsData = async () => {
    setLoading(true);
    try {
      const [aiRes, sessRes] = await Promise.all([
        api.getAIPreferences().catch(() => null),
        api.getActiveSessions().catch(() => []),
      ]);
      if (aiRes) setAiForm(aiRes);
      if (sessRes) setSessions(sessRes);
    } catch (err) {
      console.error("Failed to load settings:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAIPreferences = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const updated = await api.updateAIPreferences(aiForm);
      setAiForm(updated);
      setMessage({ type: 'success', text: 'AI Learning Preferences saved to database!' });
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Failed to save AI preferences.' });
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setMessage({ type: 'error', text: 'New passwords do not match.' });
      return;
    }
    setSaving(true);
    setMessage(null);
    try {
      await api.changePassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setMessage({ type: 'success', text: 'Password updated successfully!' });
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Failed to change password.' });
    } finally {
      setSaving(false);
    }
  };

  const handleSignOutAllDevices = async () => {
    try {
      await api.signOutAllDevices();
      setMessage({ type: 'success', text: 'Signed out of all other active devices.' });
      fetchSettingsData();
    } catch (err: any) {
      setMessage({ type: 'error', text: 'Failed to sign out all devices.' });
    }
  };

  const handleDownloadMyData = async () => {
    try {
      const data = await api.downloadMyData();
      const jsonStr = JSON.stringify(data, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `LearnPilot_Data_${user?.email || 'export'}.json`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (err: any) {
      setMessage({ type: 'error', text: 'Failed to generate My Data download export.' });
    }
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirmText !== 'DELETE ACCOUNT') {
      setMessage({ type: 'error', text: 'Please type DELETE ACCOUNT to confirm deletion.' });
      return;
    }
    setSaving(true);
    try {
      await api.deleteAccount();
      logout();
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Failed to delete account.' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8 flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <RefreshCw className="w-8 h-8 text-primaryAccent animate-spin" />
        <p className="text-sm font-mono text-textMuted">Loading account settings & preferences...</p>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 animate-fade-in">
      {/* Page Title */}
      <div className="p-6 bg-surface border border-cardBorder rounded-3xl shadow-subtle flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-primaryAccent to-aiCyan flex items-center justify-center text-white shadow-indigoGlow">
            <Sliders className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-black text-textPrimary tracking-tight">Account Settings</h1>
            <p className="text-xs text-textMuted font-mono">Manage preferences, security, and data</p>
          </div>
        </div>
      </div>

      {/* Alert Messages */}
      {message && (
        <div className={`p-4 rounded-2xl border flex items-center justify-between text-xs font-semibold ${
          message.type === 'success' ? 'bg-successGreen/10 border-successGreen/30 text-successGreen' : 'bg-dangerRose/10 border-dangerRose/30 text-dangerRose'
        }`}>
          <span>{message.text}</span>
          <button onClick={() => setMessage(null)} className="opacity-70 hover:opacity-100">✕</button>
        </div>
      )}

      {/* Settings Tabs Bar */}
      <div className="flex flex-wrap items-center gap-2 border-b border-cardBorder pb-2">
        <button
          onClick={() => setActiveTab('appearance')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'appearance' ? 'bg-primaryAccent text-white shadow-indigoGlow' : 'text-textSecondary hover:bg-surfaceHover'
          }`}
        >
          Appearance & Theme
        </button>
        <button
          onClick={() => setActiveTab('ai')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'ai' ? 'bg-primaryAccent text-white shadow-indigoGlow' : 'text-textSecondary hover:bg-surfaceHover'
          }`}
        >
          AI Learning Preferences
        </button>
        <button
          onClick={() => setActiveTab('security')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'security' ? 'bg-primaryAccent text-white shadow-indigoGlow' : 'text-textSecondary hover:bg-surfaceHover'
          }`}
        >
          Security & Password
        </button>
        <button
          onClick={() => setActiveTab('my-data')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'my-data' ? 'bg-primaryAccent text-white shadow-indigoGlow' : 'text-textSecondary hover:bg-surfaceHover'
          }`}
        >
          My Data & Privacy
        </button>
      </div>

      {/* 1. Appearance Tab */}
      {activeTab === 'appearance' && (
        <div className="p-6 bg-surface border border-cardBorder rounded-3xl space-y-6">
          <div className="space-y-1">
            <h2 className="text-base font-black text-textPrimary">Appearance Theme</h2>
            <p className="text-xs text-textMuted font-mono">Select your preferred color scheme across LearnPilot</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <button
              onClick={() => setTheme('dark')}
              className={`p-5 rounded-2xl border text-left space-y-3 transition-all cursor-pointer ${
                theme === 'dark' ? 'bg-primaryAccent/15 border-primaryAccent font-bold text-primaryAccent' : 'bg-surfaceElevated border-cardBorder text-textSecondary hover:border-textMuted'
              }`}
            >
              <Moon className="w-6 h-6 text-primaryAccent" />
              <div>
                <div className="text-sm font-black">☾ Dark Theme</div>
                <div className="text-[11px] text-textMuted font-normal mt-0.5">High-contrast futuristic SaaS dark mode</div>
              </div>
            </button>

            <button
              onClick={() => setTheme('light')}
              className={`p-5 rounded-2xl border text-left space-y-3 transition-all cursor-pointer ${
                theme === 'light' ? 'bg-primaryAccent/15 border-primaryAccent font-bold text-primaryAccent' : 'bg-surfaceElevated border-cardBorder text-textSecondary hover:border-textMuted'
              }`}
            >
              <Sun className="w-6 h-6 text-warningAmber" />
              <div>
                <div className="text-sm font-black">☀ Light Theme</div>
                <div className="text-[11px] text-textMuted font-normal mt-0.5">Clean light UI theme</div>
              </div>
            </button>

            <button
              onClick={() => setTheme('system')}
              className={`p-5 rounded-2xl border text-left space-y-3 transition-all cursor-pointer ${
                theme === 'system' ? 'bg-primaryAccent/15 border-primaryAccent font-bold text-primaryAccent' : 'bg-surfaceElevated border-cardBorder text-textSecondary hover:border-textMuted'
              }`}
            >
              <Monitor className="w-6 h-6 text-aiCyan" />
              <div>
                <div className="text-sm font-black">◐ System Preference</div>
                <div className="text-[11px] text-textMuted font-normal mt-0.5">Automatically match OS dark/light mode</div>
              </div>
            </button>
          </div>
        </div>
      )}

      {/* 2. AI Learning Preferences Tab */}
      {activeTab === 'ai' && (
        <form onSubmit={handleSaveAIPreferences} className="p-6 bg-surface border border-cardBorder rounded-3xl space-y-6">
          <div className="space-y-1">
            <h2 className="text-base font-black text-textPrimary">AI Copilot & Recommendation Preferences</h2>
            <p className="text-xs text-textMuted font-mono">These settings directly tune the AI Copilot and recommendation engines</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            {/* Learning Pace */}
            <div>
              <label className="text-xs font-mono text-textMuted uppercase font-bold">Learning Pace</label>
              <select
                value={aiForm.learning_pace}
                onChange={e => setAiForm({ ...aiForm, learning_pace: e.target.value })}
                className="w-full mt-1 px-3 py-2.5 bg-surfaceElevated border border-cardBorder rounded-xl text-xs text-textPrimary outline-none focus:border-primaryAccent"
              >
                <option value="Slow">Slow — Thorough explanations with extra revision</option>
                <option value="Normal">Normal — Balanced pace and regular practice</option>
                <option value="Fast">Fast — Accelerated coverage of key concepts</option>
              </select>
            </div>

            {/* Difficulty */}
            <div>
              <label className="text-xs font-mono text-textMuted uppercase font-bold">Target Difficulty</label>
              <select
                value={aiForm.difficulty}
                onChange={e => setAiForm({ ...aiForm, difficulty: e.target.value })}
                className="w-full mt-1 px-3 py-2.5 bg-surfaceElevated border border-cardBorder rounded-xl text-xs text-textPrimary outline-none focus:border-primaryAccent"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
                <option value="Challenging">Challenging</option>
              </select>
            </div>

            {/* Explanation Style */}
            <div>
              <label className="text-xs font-mono text-textMuted uppercase font-bold">Explanation Style</label>
              <select
                value={aiForm.explanation_style}
                onChange={e => setAiForm({ ...aiForm, explanation_style: e.target.value })}
                className="w-full mt-1 px-3 py-2.5 bg-surfaceElevated border border-cardBorder rounded-xl text-xs text-textPrimary outline-none focus:border-primaryAccent"
              >
                <option value="Short">Short — Concise bullet points</option>
                <option value="Detailed">Detailed — Comprehensive deep-dive explanations</option>
                <option value="Technical">Technical — Rigorous code & math formulations</option>
                <option value="Example-based">Example-based — Code samples and practical scenarios</option>
              </select>
            </div>

            {/* Preferred Language */}
            <div>
              <label className="text-xs font-mono text-textMuted uppercase font-bold">Preferred Language</label>
              <select
                value={aiForm.language}
                onChange={e => setAiForm({ ...aiForm, language: e.target.value })}
                className="w-full mt-1 px-3 py-2.5 bg-surfaceElevated border border-cardBorder rounded-xl text-xs text-textPrimary outline-none focus:border-primaryAccent"
              >
                <option value="English">English</option>
                <option value="Hindi">Hindi</option>
                <option value="Hinglish">Hinglish</option>
              </select>
            </div>
          </div>

          {/* AI Feature Switches */}
          <div className="pt-4 border-t border-cardBorder space-y-3">
            <h3 className="text-xs font-mono text-textMuted uppercase font-bold">AI Feature Toggles</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { key: 'personalized_recommendations', label: 'Personalized Resource Recommendations' },
                { key: 'weak_topic_detection', label: 'Automatic Weak Topic Detection' },
                { key: 'daily_planning', label: 'Adaptive Daily Planning' },
                { key: 'ai_study_assistant', label: 'AI Study Assistant Modes' },
                { key: 'exam_mode', label: 'Strict Exam Mode' },
                { key: 'career_recommendations', label: 'Career GPS Recommendations' },
              ].map(f => (
                <label key={f.key} className="flex items-center gap-3 p-3 bg-surfaceElevated rounded-2xl border border-cardBorder cursor-pointer">
                  <input
                    type="checkbox"
                    checked={(aiForm as any)[f.key]}
                    onChange={e => setAiForm({ ...aiForm, [f.key]: e.target.checked })}
                    className="w-4 h-4 rounded text-primaryAccent border-cardBorder focus:ring-0"
                  />
                  <span className="text-xs font-medium text-textPrimary">{f.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 bg-primaryAccent text-white text-xs font-bold rounded-xl shadow-indigoGlow hover:opacity-90 transition-all flex items-center gap-2 cursor-pointer"
            >
              <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save AI Preferences'}
            </button>
          </div>
        </form>
      )}

      {/* 3. Security Tab */}
      {activeTab === 'security' && (
        <div className="space-y-6">
          {/* Change Password */}
          <form onSubmit={handleChangePassword} className="p-6 bg-surface border border-cardBorder rounded-3xl space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-cardBorder">
              <Key className="w-5 h-5 text-primaryAccent" />
              <h2 className="text-base font-black text-textPrimary">Change Password</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-mono text-textMuted uppercase font-bold">Current Password</label>
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={e => setCurrentPassword(e.target.value)}
                  className="w-full mt-1 px-3 py-2 bg-surfaceElevated border border-cardBorder rounded-xl text-xs text-textPrimary outline-none focus:border-primaryAccent"
                />
              </div>
              <div>
                <label className="text-xs font-mono text-textMuted uppercase font-bold">New Password</label>
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  className="w-full mt-1 px-3 py-2 bg-surfaceElevated border border-cardBorder rounded-xl text-xs text-textPrimary outline-none focus:border-primaryAccent"
                />
              </div>
              <div>
                <label className="text-xs font-mono text-textMuted uppercase font-bold">Confirm New Password</label>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  className="w-full mt-1 px-3 py-2 bg-surfaceElevated border border-cardBorder rounded-xl text-xs text-textPrimary outline-none focus:border-primaryAccent"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 bg-primaryAccent text-white text-xs font-bold rounded-xl shadow-indigoGlow hover:opacity-90 transition-all flex items-center gap-2 cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" /> Update Password
            </button>
          </form>

          {/* Active Sessions */}
          <div className="p-6 bg-surface border border-cardBorder rounded-3xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-cardBorder">
              <div className="flex items-center gap-2">
                <Smartphone className="w-5 h-5 text-successGreen" />
                <h2 className="text-base font-black text-textPrimary">Active Sessions</h2>
              </div>
              <button
                onClick={handleSignOutAllDevices}
                className="px-3 py-1.5 bg-dangerRose/10 border border-dangerRose/30 text-dangerRose rounded-xl text-xs font-bold hover:bg-dangerRose/20 transition-all cursor-pointer"
              >
                Sign Out All Other Devices
              </button>
            </div>

            <div className="space-y-2">
              {sessions.map((s, idx) => (
                <div key={idx} className="p-3 bg-surfaceElevated rounded-2xl border border-cardBorder flex items-center justify-between text-xs">
                  <div>
                    <div className="font-bold text-textPrimary">{s.device_info}</div>
                    <div className="text-[10px] text-textMuted font-mono">{s.ip_address} • {s.location}</div>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-successGreen/15 text-successGreen font-mono font-bold text-[10px]">
                    Active Now
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 4. My Data Tab */}
      {activeTab === 'my-data' && (
        <div className="p-6 bg-surface border border-cardBorder rounded-3xl space-y-6">
          <div className="space-y-1">
            <h2 className="text-base font-black text-textPrimary">My Data & Privacy Controls</h2>
            <p className="text-xs text-textMuted font-mono">View, download, or delete all personal LearnPilot records</p>
          </div>

          <div className="p-4 bg-surfaceElevated rounded-2xl border border-cardBorder space-y-3">
            <h3 className="text-xs font-bold text-textPrimary">What LearnPilot Stores:</h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-textSecondary list-disc list-inside font-mono">
              <li>Profile Information & Student ID</li>
              <li>Academic Profile & Degree Info</li>
              <li>Learning History & BKT Scores</li>
              <li>Completed Tasks & Study Sessions</li>
              <li>Assessment Attempts & Confidence Gaps</li>
              <li>AI Copilot Conversation Contexts</li>
              <li>Career Preferences & Skill Gap Data</li>
            </ul>
          </div>

          <div className="flex flex-wrap gap-4 pt-2">
            <button
              onClick={handleDownloadMyData}
              className="px-5 py-2.5 bg-primaryAccent text-white text-xs font-bold rounded-xl shadow-indigoGlow hover:opacity-90 transition-all flex items-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" /> Download My Data (JSON)
            </button>

            <button
              onClick={() => setIsDeleteModalOpen(true)}
              className="px-5 py-2.5 bg-dangerRose/10 border border-dangerRose/30 text-dangerRose text-xs font-bold rounded-xl hover:bg-dangerRose/20 transition-all flex items-center gap-2 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" /> Delete My Account
            </button>
          </div>
        </div>
      )}

      {/* Delete Account Modal Confirmation */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="p-6 bg-surface border border-dangerRose/40 rounded-3xl shadow-large max-w-md w-full space-y-4">
            <div className="flex items-center gap-3 text-dangerRose">
              <AlertTriangle className="w-6 h-6" />
              <h3 className="text-base font-black">Delete Account Permanently</h3>
            </div>
            <p className="text-xs text-textSecondary leading-relaxed">
              This action cannot be undone. All your progress, BKT mastery scores, academic credentials, and AI tutoring logs will be permanently erased.
            </p>
            <div>
              <label className="text-[11px] font-mono text-textMuted uppercase font-bold">
                Type <strong>DELETE ACCOUNT</strong> to confirm:
              </label>
              <input
                type="text"
                value={deleteConfirmText}
                onChange={e => setDeleteConfirmText(e.target.value)}
                className="w-full mt-1 px-3 py-2 bg-surfaceElevated border border-cardBorder rounded-xl text-xs text-textPrimary outline-none focus:border-dangerRose"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setIsDeleteModalOpen(false)}
                className="px-4 py-2 bg-surfaceElevated border border-cardBorder text-textSecondary rounded-xl text-xs font-bold hover:text-textPrimary"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteAccount}
                disabled={deleteConfirmText !== 'DELETE ACCOUNT' || saving}
                className="px-4 py-2 bg-dangerRose text-white text-xs font-bold rounded-xl shadow-subtle disabled:opacity-50 cursor-pointer"
              >
                {saving ? 'Deleting...' : 'Confirm Permanent Deletion'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
