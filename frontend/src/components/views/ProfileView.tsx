"use client";

import React, { useState, useEffect } from 'react';
import { 
  UserCheck, Mail, Shield, Calendar, Edit3, Award, GraduationCap, 
  BookOpen, Target, CheckCircle2, Flame, Layers, Clock, Sparkles, Save, Check, AlertCircle, RefreshCw
} from 'lucide-react';
import { api } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';

interface ProfileViewProps {
  initialTab?: string;
}

export default function ProfileView({ initialTab = 'overview' }: ProfileViewProps) {
  const { user, refreshUser } = useAuth();
  const [activeSubTab, setActiveSubTab] = useState<'overview' | 'academic' | 'learning'>(
    initialTab === 'academic' ? 'academic' : 'overview'
  );

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Profile data state
  const [profileData, setProfileData] = useState<any>(null);
  const [academicData, setAcademicData] = useState<any>({
    degree: 'B.Tech Computer Science',
    college: 'Computer Science Institute',
    branch: 'Computer Science & Engineering',
    current_year: '3rd Year',
    current_semester: '6th Semester',
    cgpa: 8.5,
    target_cgpa: 9.0,
    graduation_year: '2027',
    academic_goals_json: ['Maintain CGPA > 8.5', 'Complete Final Year Project'],
    target_examinations_json: ['GATE CS 2027', 'Campus Placements 2026'],
  });

  const [isEditingHeader, setIsEditingHeader] = useState(false);
  const [editFullName, setEditFullName] = useState('');
  const [editUsername, setEditUsername] = useState('');

  const [isEditingAcademic, setIsEditingAcademic] = useState(false);
  const [academicForm, setAcademicForm] = useState({ ...academicData });

  useEffect(() => {
    fetchFullProfiles();
  }, []);

  const fetchFullProfiles = async () => {
    setLoading(true);
    try {
      const [pRes, aRes] = await Promise.all([
        api.getProfile().catch(() => null),
        api.getAcademicProfile().catch(() => null),
      ]);
      if (pRes) setProfileData(pRes);
      if (aRes) {
        setAcademicData(aRes);
        setAcademicForm(aRes);
      }
      if (user) {
        setEditFullName(user.full_name || '');
        setEditUsername(user.username || user.email.split('@')[0]);
      }
    } catch (err) {
      console.error("Failed to load profiles:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAcademic = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const updated = await api.updateAcademicProfile(academicForm);
      setAcademicData(updated);
      setIsEditingAcademic(false);
      setMessage({ type: 'success', text: 'Academic Profile updated successfully.' });
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Failed to update academic profile.' });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveHeader = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      await api.updateProfile({ target_role: profileData?.target_role });
      await refreshUser();
      setIsEditingHeader(false);
      setMessage({ type: 'success', text: 'Profile information updated.' });
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Failed to update profile.' });
    } finally {
      setSaving(false);
    }
  };

  const initials = user?.full_name 
    ? user.full_name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
    : 'LP';

  if (loading) {
    return (
      <div className="p-8 flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <RefreshCw className="w-8 h-8 text-primaryAccent animate-spin" />
        <p className="text-sm font-mono text-textMuted">Loading verified profile data...</p>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 animate-fade-in">
      {/* Alert Messages */}
      {message && (
        <div className={`p-4 rounded-2xl border flex items-center justify-between text-xs font-semibold ${
          message.type === 'success' ? 'bg-successGreen/10 border-successGreen/30 text-successGreen' : 'bg-dangerRose/10 border-dangerRose/30 text-dangerRose'
        }`}>
          <div className="flex items-center gap-2">
            {message.type === 'success' ? <Check className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
            <span>{message.text}</span>
          </div>
          <button onClick={() => setMessage(null)} className="opacity-70 hover:opacity-100">✕</button>
        </div>
      )}

      {/* 1. Profile Header Card */}
      <div className="p-6 bg-surface border border-cardBorder rounded-3xl shadow-subtle space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-cardBorder">
          <div className="flex items-start md:items-center gap-4">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-primaryAccent via-secondaryAccent to-aiCyan flex items-center justify-center text-white font-black text-2xl shadow-indigoGlow shrink-0">
              {initials}
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-3">
                <h1 className="text-xl font-black text-textPrimary tracking-tight">{user?.full_name}</h1>
                <span className="px-2.5 py-0.5 rounded-full bg-successGreen/15 text-successGreen border border-successGreen/30 text-[10px] font-bold font-mono uppercase tracking-wider flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> {user?.account_status || 'Active'}
                </span>
              </div>
              <p className="text-xs text-textSecondary font-mono flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-primaryAccent" /> {user?.email}
              </p>
              <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono text-textMuted pt-1">
                <span>Account: <strong className="text-textPrimary">{user?.account_type || 'Student'}</strong></span>
                <span>•</span>
                <span>Student ID: <strong className="text-primaryAccent font-bold">{user?.student_id || 'PILOT-732AB5'}</strong></span>
                <span>•</span>
                <span>Joined: <strong className="text-textSecondary">{user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'Active Member'}</strong></span>
              </div>
            </div>
          </div>

          <button
            onClick={() => setIsEditingHeader(!isEditingHeader)}
            className="px-4 py-2 bg-surfaceElevated border border-cardBorder hover:border-primaryAccent/50 rounded-xl text-xs font-bold text-textPrimary flex items-center gap-2 transition-all cursor-pointer self-start md:self-auto"
          >
            <Edit3 className="w-3.5 h-3.5 text-primaryAccent" />
            <span>Edit Profile</span>
          </button>
        </div>

        {/* Header Stats Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-3.5 bg-surfaceElevated rounded-2xl border border-cardBorder">
            <div className="text-[10px] font-mono text-textMuted uppercase font-bold">Target Role</div>
            <div className="text-sm font-black text-textPrimary truncate mt-0.5">{profileData?.target_role || 'AI/ML Engineer'}</div>
          </div>
          <div className="p-3.5 bg-surfaceElevated rounded-2xl border border-cardBorder">
            <div className="text-[10px] font-mono text-textMuted uppercase font-bold">Current Level</div>
            <div className="text-sm font-black text-primaryAccent mt-0.5">{profileData?.current_level || 'Intermediate'}</div>
          </div>
          <div className="p-3.5 bg-surfaceElevated rounded-2xl border border-cardBorder">
            <div className="text-[10px] font-mono text-textMuted uppercase font-bold">Current Streak</div>
            <div className="text-sm font-black text-warningAmber flex items-center gap-1 mt-0.5">
              <Flame className="w-4 h-4 fill-warningAmber" /> {user?.streak || 0} Days
            </div>
          </div>
          <div className="p-3.5 bg-surfaceElevated rounded-2xl border border-cardBorder">
            <div className="text-[10px] font-mono text-textMuted uppercase font-bold">Total Flight XP</div>
            <div className="text-sm font-black text-successGreen flex items-center gap-1 mt-0.5">
              <Award className="w-4 h-4" /> {user?.xp || 0} XP
            </div>
          </div>
        </div>
      </div>

      {/* Sub Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-cardBorder pb-2">
        <button
          onClick={() => setActiveSubTab('overview')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeSubTab === 'overview' ? 'bg-primaryAccent text-white shadow-indigoGlow' : 'text-textSecondary hover:bg-surfaceHover'
          }`}
        >
          My Profile Overview
        </button>
        <button
          onClick={() => setActiveSubTab('academic')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeSubTab === 'academic' ? 'bg-primaryAccent text-white shadow-indigoGlow' : 'text-textSecondary hover:bg-surfaceHover'
          }`}
        >
          Academic Profile
        </button>
        <button
          onClick={() => setActiveSubTab('learning')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeSubTab === 'learning' ? 'bg-primaryAccent text-white shadow-indigoGlow' : 'text-textSecondary hover:bg-surfaceHover'
          }`}
        >
          Learning Metrics
        </button>
      </div>

      {/* 2. Academic Profile View */}
      {activeSubTab === 'academic' && (
        <div className="p-6 bg-surface border border-cardBorder rounded-3xl space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2.5 bg-primaryAccent/15 text-primaryAccent rounded-xl">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-black text-textPrimary">Academic Profile</h2>
                <p className="text-xs text-textMuted font-mono">Verified university & degree credentials</p>
              </div>
            </div>
            <button
              onClick={() => setIsEditingAcademic(!isEditingAcademic)}
              className="px-3.5 py-1.5 bg-surfaceElevated border border-cardBorder hover:border-primaryAccent/50 rounded-xl text-xs font-bold text-textPrimary flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5 text-primaryAccent" />
              <span>{isEditingAcademic ? 'Cancel Editing' : 'Edit Academic Info'}</span>
            </button>
          </div>

          {isEditingAcademic ? (
            <form onSubmit={handleSaveAcademic} className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-cardBorder">
              <div>
                <label className="text-[11px] font-mono text-textMuted uppercase font-bold">Degree</label>
                <input
                  type="text"
                  value={academicForm.degree || ''}
                  onChange={e => setAcademicForm({ ...academicForm, degree: e.target.value })}
                  className="w-full mt-1 px-3 py-2 bg-surfaceElevated border border-cardBorder rounded-xl text-xs text-textPrimary focus:border-primaryAccent outline-none"
                  placeholder="e.g. B.Tech Computer Science"
                />
              </div>
              <div>
                <label className="text-[11px] font-mono text-textMuted uppercase font-bold">College / University</label>
                <input
                  type="text"
                  value={academicForm.college || ''}
                  onChange={e => setAcademicForm({ ...academicForm, college: e.target.value })}
                  className="w-full mt-1 px-3 py-2 bg-surfaceElevated border border-cardBorder rounded-xl text-xs text-textPrimary focus:border-primaryAccent outline-none"
                  placeholder="University name"
                />
              </div>
              <div>
                <label className="text-[11px] font-mono text-textMuted uppercase font-bold">Branch / Specialization</label>
                <input
                  type="text"
                  value={academicForm.branch || ''}
                  onChange={e => setAcademicForm({ ...academicForm, branch: e.target.value })}
                  className="w-full mt-1 px-3 py-2 bg-surfaceElevated border border-cardBorder rounded-xl text-xs text-textPrimary focus:border-primaryAccent outline-none"
                />
              </div>
              <div>
                <label className="text-[11px] font-mono text-textMuted uppercase font-bold">Current Year</label>
                <input
                  type="text"
                  value={academicForm.current_year || ''}
                  onChange={e => setAcademicForm({ ...academicForm, current_year: e.target.value })}
                  className="w-full mt-1 px-3 py-2 bg-surfaceElevated border border-cardBorder rounded-xl text-xs text-textPrimary focus:border-primaryAccent outline-none"
                />
              </div>
              <div>
                <label className="text-[11px] font-mono text-textMuted uppercase font-bold">Current Semester</label>
                <input
                  type="text"
                  value={academicForm.current_semester || ''}
                  onChange={e => setAcademicForm({ ...academicForm, current_semester: e.target.value })}
                  className="w-full mt-1 px-3 py-2 bg-surfaceElevated border border-cardBorder rounded-xl text-xs text-textPrimary focus:border-primaryAccent outline-none"
                />
              </div>
              <div>
                <label className="text-[11px] font-mono text-textMuted uppercase font-bold">Current CGPA / GPA</label>
                <input
                  type="number"
                  step="0.01"
                  value={academicForm.cgpa || ''}
                  onChange={e => setAcademicForm({ ...academicForm, cgpa: parseFloat(e.target.value) })}
                  className="w-full mt-1 px-3 py-2 bg-surfaceElevated border border-cardBorder rounded-xl text-xs text-textPrimary focus:border-primaryAccent outline-none"
                />
              </div>
              <div>
                <label className="text-[11px] font-mono text-textMuted uppercase font-bold">Target CGPA</label>
                <input
                  type="number"
                  step="0.01"
                  value={academicForm.target_cgpa || ''}
                  onChange={e => setAcademicForm({ ...academicForm, target_cgpa: parseFloat(e.target.value) })}
                  className="w-full mt-1 px-3 py-2 bg-surfaceElevated border border-cardBorder rounded-xl text-xs text-textPrimary focus:border-primaryAccent outline-none"
                />
              </div>
              <div>
                <label className="text-[11px] font-mono text-textMuted uppercase font-bold">Graduation Year</label>
                <input
                  type="text"
                  value={academicForm.graduation_year || ''}
                  onChange={e => setAcademicForm({ ...academicForm, graduation_year: e.target.value })}
                  className="w-full mt-1 px-3 py-2 bg-surfaceElevated border border-cardBorder rounded-xl text-xs text-textPrimary focus:border-primaryAccent outline-none"
                />
              </div>
              <div className="md:col-span-2 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 bg-primaryAccent text-white text-xs font-bold rounded-xl shadow-indigoGlow hover:opacity-90 transition-all flex items-center gap-2 cursor-pointer"
                >
                  <Save className="w-4 h-4" /> {saving ? 'Saving Changes...' : 'Save Academic Profile'}
                </button>
              </div>
            </form>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-4 border-t border-cardBorder">
              <div className="p-4 bg-surfaceElevated rounded-2xl border border-cardBorder space-y-1">
                <div className="text-[10px] font-mono text-textMuted uppercase font-bold">Degree</div>
                <div className="text-sm font-bold text-textPrimary">{academicData.degree || 'B.Tech Computer Science'}</div>
              </div>
              <div className="p-4 bg-surfaceElevated rounded-2xl border border-cardBorder space-y-1">
                <div className="text-[10px] font-mono text-textMuted uppercase font-bold">College / University</div>
                <div className="text-sm font-bold text-textPrimary">{academicData.college || 'Computer Science Institute'}</div>
              </div>
              <div className="p-4 bg-surfaceElevated rounded-2xl border border-cardBorder space-y-1">
                <div className="text-[10px] font-mono text-textMuted uppercase font-bold">Branch / Specialization</div>
                <div className="text-sm font-bold text-textPrimary">{academicData.branch || 'Computer Science & Engineering'}</div>
              </div>
              <div className="p-4 bg-surfaceElevated rounded-2xl border border-cardBorder space-y-1">
                <div className="text-[10px] font-mono text-textMuted uppercase font-bold">Current Year & Semester</div>
                <div className="text-sm font-bold text-textPrimary">{academicData.current_year || '3rd Year'} • {academicData.current_semester || '6th Sem'}</div>
              </div>
              <div className="p-4 bg-surfaceElevated rounded-2xl border border-cardBorder space-y-1">
                <div className="text-[10px] font-mono text-textMuted uppercase font-bold">Current CGPA / Target</div>
                <div className="text-sm font-bold text-successGreen">{academicData.cgpa || 8.5} / {academicData.target_cgpa || 9.0} CGPA</div>
              </div>
              <div className="p-4 bg-surfaceElevated rounded-2xl border border-cardBorder space-y-1">
                <div className="text-[10px] font-mono text-textMuted uppercase font-bold">Graduation Year</div>
                <div className="text-sm font-bold text-textPrimary">{academicData.graduation_year || '2027'}</div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. Learning Metrics & Overview */}
      {(activeSubTab === 'overview' || activeSubTab === 'learning') && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Learning Profile Parameters */}
          <div className="p-6 bg-surface border border-cardBorder rounded-3xl space-y-4">
            <div className="flex items-center gap-2.5 pb-3 border-b border-cardBorder">
              <BookOpen className="w-5 h-5 text-primaryAccent" />
              <h2 className="text-base font-black text-textPrimary">Learning Profile</h2>
            </div>
            <div className="space-y-3 text-xs">
              <div className="flex justify-between py-2 border-b border-cardBorder/50">
                <span className="text-textMuted font-mono">Daily Study Target</span>
                <span className="font-bold text-textPrimary">{profileData?.daily_study_target_hours || 3} Hours / Day</span>
              </div>
              <div className="flex justify-between py-2 border-b border-cardBorder/50">
                <span className="text-textMuted font-mono">Preferred Explanation</span>
                <span className="font-bold text-textPrimary">{profileData?.preferred_explanation_style || 'Example-based'}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-cardBorder/50">
                <span className="text-textMuted font-mono">Preferred Language</span>
                <span className="font-bold text-textPrimary">{profileData?.preferred_language || 'English'}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-textMuted font-mono">Target Career Goal</span>
                <span className="font-bold text-primaryAccent">{profileData?.target_role || 'AI/ML Engineer'}</span>
              </div>
            </div>
          </div>

          {/* Database Calculated Statistics */}
          <div className="p-6 bg-surface border border-cardBorder rounded-3xl space-y-4">
            <div className="flex items-center gap-2.5 pb-3 border-b border-cardBorder">
              <Target className="w-5 h-5 text-secondaryAccent" />
              <h2 className="text-base font-black text-textPrimary">Calculated Activity Statistics</h2>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-surfaceElevated rounded-2xl border border-cardBorder text-center">
                <div className="text-xl font-black text-textPrimary">{profileData?.tasks_completed_count || 0}</div>
                <div className="text-[10px] font-mono text-textMuted uppercase mt-1">Tasks Completed</div>
              </div>
              <div className="p-3 bg-surfaceElevated rounded-2xl border border-cardBorder text-center">
                <div className="text-xl font-black text-primaryAccent">{profileData?.problems_solved_count || 0}</div>
                <div className="text-[10px] font-mono text-textMuted uppercase mt-1">Problems Solved</div>
              </div>
              <div className="p-3 bg-surfaceElevated rounded-2xl border border-cardBorder text-center">
                <div className="text-xl font-black text-successGreen">{profileData?.courses_completed_count || 0}</div>
                <div className="text-[10px] font-mono text-textMuted uppercase mt-1">Courses Completed</div>
              </div>
              <div className="p-3 bg-surfaceElevated rounded-2xl border border-cardBorder text-center">
                <div className="text-xl font-black text-warningAmber">{user?.streak || 0}</div>
                <div className="text-[10px] font-mono text-textMuted uppercase mt-1">Current Streak (Days)</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
