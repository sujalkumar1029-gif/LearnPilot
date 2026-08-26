"use client";

import React, { useEffect, useState } from 'react';
import { 
  Navigation, Layers, Target, CheckCircle2, AlertTriangle, XCircle, 
  ArrowRight, Plus, ExternalLink, Github, Play, Sparkles, RefreshCcw, Briefcase
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { SkeletonLoader } from '../ui/SkeletonLoader';
import { api } from '../../lib/api';

interface CareerGPSViewProps {
  onNavigate: (tab: string) => void;
}

export default function CareerGPSView({ onNavigate }: CareerGPSViewProps) {
  const [details, setDetails] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isAddProjectOpen, setIsAddProjectOpen] = useState(false);

  // Project form state
  const [projName, setProjName] = useState('');
  const [projDesc, setProjDesc] = useState('');
  const [projTech, setProjTech] = useState('Python, YOLO, Flask, SQLite');
  const [githubUrl, setGithubUrl] = useState('');
  const [demoUrl, setDemoUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchDetails = async () => {
    setLoading(true);
    try {
      const data = await api.getCareerGPSDetails();
      setDetails(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, []);

  const handleAddProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const techList = projTech.split(',').map(t => t.trim()).filter(Boolean);
      await api.createUserProject({
        name: projName,
        description: projDesc,
        technologies: techList,
        github_url: githubUrl,
        demo_url: demoUrl,
        skills_demonstrated: techList
      });
      setProjName('');
      setProjDesc('');
      setIsAddProjectOpen(false);
      await fetchDetails();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStartMissionFromAction = async (nextAction: any) => {
    if (nextAction?.linked_mission_id) {
      try {
        await api.startMission(nextAction.linked_mission_id);
      } catch (e) {
        console.error(e);
      }
    }
    onNavigate('challenges'); // Switch to Daily Mission Hub execution center
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6 max-w-7xl mx-auto select-none animate-pulse">
        <SkeletonLoader className="h-40 rounded-3xl w-full" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <SkeletonLoader className="lg:col-span-2 h-96 rounded-3xl" />
          <SkeletonLoader className="h-96 rounded-3xl" />
        </div>
      </div>
    );
  }

  const skillGaps = details?.skill_gaps || [];
  const stages = details?.roadmap_stages || [];
  const nextAction = details?.next_best_action;
  const breakdown = details?.readiness_breakdown || {};
  const projects = details?.projects || [];

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto select-none animate-page-enter">
      {/* 1. CAREER GPS HEADER HUD */}
      <div className="p-6 bg-surface border border-cardBorder rounded-3xl shadow-large relative overflow-hidden transition-colors duration-250">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-primaryAccent/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <Badge variant="blue" pulse dot font-mono>CAREER NAVIGATION TELEMETRY</Badge>
              <span className="text-xs font-mono text-textMuted">• REAL-TIME SKILL GAP ENGINE</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-textPrimary tracking-tight uppercase flex items-center gap-2">
              <Navigation className="w-7 h-7 text-primaryAccent shrink-0" />
              TARGET ROLE: {details?.target_career}
            </h1>
            <p className="text-xs text-textSecondary font-medium">
              Current Position: <strong className="text-textPrimary font-bold">{details?.current_education}</strong>. Calculated Readiness Level: <strong className="text-successGreen font-bold">{details?.estimated_readiness_level} ({details?.readiness_score_pct}%)</strong>.
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="px-5 py-3 bg-surfaceElevated border border-cardBorder rounded-2xl text-center">
              <div className="text-[10px] font-mono text-textMuted uppercase font-bold">Career Readiness</div>
              <div className="text-3xl font-black text-successGreen">{details?.readiness_score_pct}%</div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Skill Gap Analysis & Roadmap */}
        <div className="lg:col-span-2 space-y-6">
          {/* 2. SKILL GAP ANALYSIS */}
          <Card glow gradientBorder className="bg-surface border-cardBorder">
            <CardHeader>
              <div>
                <CardTitle icon={<Target className="w-5 h-5 text-primaryAccent" />}>Target Skill Gap Analysis</CardTitle>
                <CardDescription>Required vs Actual Demonstrated Mastery Vector</CardDescription>
              </div>
              <Badge variant="blue">Skill Telemetry</Badge>
            </CardHeader>
            <CardContent className="space-y-4">
              {skillGaps.map((sk: any, idx: number) => {
                const isMastered = sk.status_indicator.includes('Mastered');
                const isDeveloping = sk.status_indicator.includes('Developing');

                return (
                  <div key={idx} className="p-4 bg-surfaceElevated border border-cardBorder rounded-2xl space-y-2">
                    <div className="flex justify-between items-center text-xs font-mono font-bold">
                      <span className="text-textPrimary flex items-center gap-2 text-sm">
                        {isMastered ? <CheckCircle2 className="w-4 h-4 text-successGreen" /> :
                         isDeveloping ? <AlertTriangle className="w-4 h-4 text-warningAmber" /> :
                         <XCircle className="w-4 h-4 text-dangerRose" />}
                        {sk.skill_name}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-textMuted">Req: {sk.required_mastery_pct}%</span>
                        <Badge variant={isMastered ? 'emerald' : isDeveloping ? 'amber' : 'rose'}>
                          {sk.status_indicator}
                        </Badge>
                      </div>
                    </div>

                    <div className="h-2 w-full bg-background rounded-full overflow-hidden border border-cardBorder">
                      <div 
                        className={`h-full rounded-full ${
                          isMastered ? 'bg-successGreen' : isDeveloping ? 'bg-warningAmber' : 'bg-dangerRose'
                        }`}
                        style={{ width: `${sk.actual_mastery_pct}%` }} 
                      />
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>

          {/* 3. VISUAL CAREER ROADMAP STAGES */}
          <Card glow className="bg-surface border-cardBorder">
            <CardHeader>
              <div>
                <CardTitle icon={<Layers className="w-5 h-5 text-secondaryAccent" />}>Visual Career Progression Roadmap</CardTitle>
                <CardDescription>Milestone stages connecting current position to target career role</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="relative pl-6 border-l-2 border-primaryAccent/30 space-y-6">
                {stages.map((st: any) => {
                  const isComp = st.status === 'Completed';
                  const isInProg = st.status === 'In Progress';

                  return (
                    <div key={st.stage_number} className="relative space-y-1.5">
                      <span className={`absolute -left-[31px] top-0 w-4 h-4 rounded-full border-2 ${
                        isComp ? 'bg-successGreen border-successGreen' : isInProg ? 'bg-primaryAccent border-white shadow-indigoGlow' : 'bg-surface border-cardBorder'
                      }`} />
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold text-textMuted uppercase">STAGE {st.stage_number}</span>
                        <Badge variant={isComp ? 'emerald' : isInProg ? 'amber' : 'slate'}>{st.status}</Badge>
                      </div>
                      <h4 className="text-base font-black text-textPrimary">{st.title}</h4>
                      <p className="text-xs text-textSecondary">{st.description}</p>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {st.skills_covered.map((sc: string, i: number) => (
                          <span key={i} className="px-2 py-0.5 bg-surfaceElevated border border-cardBorder rounded text-[10px] font-mono text-textPrimary font-bold">
                            {sc}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right 1 Col: Next Best Action, Readiness Formula & Portfolio */}
        <div className="space-y-6">
          {/* 4. CAREER NEXT BEST ACTION CARD */}
          <Card glow className="bg-gradient-to-br from-primaryAccent/15 via-surface to-background border-primaryAccent/40">
            <CardHeader className="pb-2">
              <Badge variant="blue" pulse dot font-mono>CAREER NEXT BEST ACTION</Badge>
              <span className="text-xs font-mono text-textMuted">Adaptive Execution Trigger</span>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <h3 className="text-base font-black text-textPrimary">{nextAction?.action_title}</h3>
                <p className="text-xs text-textSecondary mt-1 leading-relaxed">{nextAction?.reason}</p>
              </div>

              <div className="p-3 bg-surfaceElevated border border-cardBorder rounded-xl text-xs font-mono text-textMuted flex justify-between">
                <span>Estimated Effort:</span>
                <span className="font-bold text-primaryAccent">{nextAction?.estimated_minutes} Minutes</span>
              </div>

              <Button
                variant="primary"
                className="w-full"
                onClick={() => handleStartMissionFromAction(nextAction)}
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                Start Mission in Hub
              </Button>
            </CardContent>
          </Card>

          {/* 5. CAREER READINESS SCORE BREAKDOWN */}
          <Card className="bg-surface border-cardBorder">
            <CardHeader>
              <CardTitle icon={<Sparkles className="w-5 h-5 text-successGreen" />}>Career Readiness Index</CardTitle>
              <Badge variant="emerald">{details?.readiness_score_pct}% Overall</Badge>
            </CardHeader>
            <CardContent className="space-y-3">
              {Object.entries(breakdown).map(([key, val]: [string, any]) => (
                <div key={key} className="space-y-1">
                  <div className="flex justify-between text-xs font-mono font-bold">
                    <span className="text-textSecondary">{key}</span>
                    <span className="text-primaryAccent">{val}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-surfaceElevated rounded-full overflow-hidden border border-cardBorder">
                    <div className="h-full bg-primaryAccent rounded-full" style={{ width: `${val}%` }} />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* 6. PROJECT PORTFOLIO SECTION */}
          <Card className="bg-surface border-cardBorder">
            <CardHeader className="flex justify-between items-center">
              <div>
                <CardTitle icon={<Briefcase className="w-5 h-5 text-secondaryAccent" />}>Project Portfolio</CardTitle>
                <CardDescription>User verified project implementations</CardDescription>
              </div>
              <Button variant="outline" size="sm" onClick={() => setIsAddProjectOpen(true)} leftIcon={<Plus className="w-3.5 h-3.5" />}>
                Add Project
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {projects.length > 0 ? (
                projects.map((p: any) => (
                  <div key={p.id} className="p-3 bg-surfaceElevated border border-cardBorder rounded-xl space-y-2 text-xs">
                    <div className="flex justify-between items-start">
                      <span className="font-black text-textPrimary text-sm">{p.name}</span>
                      <Badge variant="emerald">{p.status}</Badge>
                    </div>
                    <p className="text-textMuted leading-relaxed">{p.description}</p>
                    <div className="flex flex-wrap gap-1">
                      {p.technologies_json?.map((tech: string, idx: number) => (
                        <span key={idx} className="px-1.5 py-0.5 bg-background border border-cardBorder rounded text-[9px] font-mono text-primaryAccent font-bold">
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-6 text-center text-xs text-textMuted font-mono">
                  No projects added yet. Click "+ Add Project" to build your career evidence portfolio!
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* ADD PROJECT MODAL */}
      {isAddProjectOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fade-in select-none">
          <div className="w-full max-w-md bg-surface border border-cardBorder rounded-3xl shadow-large p-6 space-y-4 relative">
            <h3 className="text-xl font-black text-textPrimary">Add Project to Portfolio</h3>

            <form onSubmit={handleAddProject} className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-textPrimary block">Project Name</label>
                <input
                  type="text"
                  required
                  value={projName}
                  onChange={(e) => setProjName(e.target.value)}
                  placeholder="e.g. Smart Attendance System"
                  className="w-full bg-surfaceElevated border border-cardBorder rounded-xl p-2.5 text-textPrimary"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-textPrimary block">Description</label>
                <textarea
                  required
                  rows={2}
                  value={projDesc}
                  onChange={(e) => setProjDesc(e.target.value)}
                  placeholder="Short description of your project..."
                  className="w-full bg-surfaceElevated border border-cardBorder rounded-xl p-2.5 text-textPrimary resize-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-textPrimary block">Technologies (comma separated)</label>
                <input
                  type="text"
                  value={projTech}
                  onChange={(e) => setProjTech(e.target.value)}
                  placeholder="Python, YOLO, Flask, SQLite"
                  className="w-full bg-surfaceElevated border border-cardBorder rounded-xl p-2.5 text-textPrimary"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <Button type="button" variant="outline" className="flex-1" onClick={() => setIsAddProjectOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" className="flex-1" isLoading={isSubmitting}>
                  Save Project
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
