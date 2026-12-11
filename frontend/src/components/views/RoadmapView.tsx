"use client";

import React, { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { MapPin, CheckCircle2, ArrowRight, Clock, ShieldAlert } from 'lucide-react';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

export default function RoadmapView({ onNavigate }: { onNavigate: (tab: string) => void }) {
  const [roadmap, setRoadmap] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getRoadmap()
      .then(res => {
        setRoadmap(res);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <div className="p-8 text-center text-textMuted">Calculating optimal Personalized Learning GPS route...</div>;
  }

  const nodes = roadmap?.nodes || [
    { id: '1', skill_name: 'Python Revision', step_order: 1, status: 'Completed', estimated_hours: 10, is_rerouted: false },
    { id: '2', skill_name: 'NumPy/Pandas', step_order: 2, status: 'Completed', estimated_hours: 15, is_rerouted: false },
    { id: '3', skill_name: 'Confusion Matrix & Evaluation (Inserted Reroute)', step_order: 3, status: 'Needs Revision', estimated_hours: 5, is_rerouted: true, reroute_reason: 'Inserted prerequisite lesson due to assessment diagnostic failure' },
    { id: '4', skill_name: 'Statistics & Probability', step_order: 4, status: 'In Progress', estimated_hours: 25, is_rerouted: false },
    { id: '5', skill_name: 'Machine Learning Fundamentals', step_order: 5, status: 'Available', estimated_hours: 30, is_rerouted: false },
    { id: '6', skill_name: 'Deep Learning', step_order: 6, status: 'Locked', estimated_hours: 45, is_rerouted: false },
    { id: '7', skill_name: 'Customer Churn Prediction Project', step_order: 7, status: 'Locked', estimated_hours: 20, is_rerouted: false },
    { id: '8', skill_name: 'FastAPI & Docker Deployment', step_order: 8, status: 'Locked', estimated_hours: 15, is_rerouted: false },
    { id: '9', skill_name: 'Interview Preparation & Mock Technical', step_order: 9, status: 'Locked', estimated_hours: 15, is_rerouted: false },
  ];

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8 animate-page-enter">
      <div>
        <Badge variant="blue" pulse dot>Optimal Personalized Learning GPS Route</Badge>
        <h1 className="text-3xl font-extrabold text-textPrimary mt-2">Optimal Learning Route Map</h1>
        <p className="text-textSecondary text-sm mt-1">
          Dynamic route calculation based on prerequisite graph, current mastery vector, and real-time performance telemetry.
        </p>
      </div>

      {/* GPS Route Overview Bar */}
      <div className="bg-card border border-cardBorder rounded-2xl p-6 shadow-large flex flex-wrap justify-between items-center gap-4 transition-colors duration-250">
        <div>
          <div className="text-xs text-textMuted">Target Destination Goal</div>
          <div className="text-xl font-bold text-textPrimary mt-0.5">{roadmap?.goal_name || "AI/ML Engineer"}</div>
        </div>
        <div className="flex space-x-6 text-sm">
          <div>
            <div className="text-xs text-textMuted">Total Est. Time</div>
            <div className="font-bold text-textPrimary">{roadmap?.total_hours_estimated || 180} hours</div>
          </div>
          <div>
            <div className="text-xs text-textMuted">Completion Target</div>
            <div className="font-bold text-successGreen">{roadmap?.target_completion_weeks || 16} weeks</div>
          </div>
        </div>
      </div>

      {/* Step-by-Step GPS Map Timeline */}
      <div className="space-y-4 relative before:absolute before:inset-0 before:left-6 before:w-0.5 before:bg-cardBorder">
        {nodes.map((node: any, idx: number) => {
          const isCompleted = node.status === 'Completed';
          const isInProgress = node.status === 'In Progress';
          const isNeedsRev = node.status === 'Needs Revision';

          return (
            <div key={node.id} className="relative pl-14 flex items-start group">
              {/* Step Node Indicator */}
              <div className={`absolute left-3 top-2 -translate-x-1/2 w-7 h-7 rounded-full flex items-center justify-center border-2 transition-all ${
                node.is_rerouted 
                  ? 'bg-warningAmber/20 border-warningAmber text-warningAmber animate-bounce' 
                  : isCompleted 
                  ? 'bg-successGreen border-successGreen text-white' 
                  : isInProgress 
                  ? 'bg-primaryAccent border-primaryAccent text-white shadow-indigoGlow' 
                  : 'bg-card border-cardBorder text-textMuted'
              }`}>
                {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : <span className="text-xs font-bold">{node.step_order}</span>}
              </div>

              {/* Step Content Card */}
              <div className={`w-full bg-card border p-5 rounded-2xl shadow-subtle transition duration-200 ${
                node.is_rerouted 
                  ? 'border-warningAmber/50 bg-warningAmber/5' 
                  : isInProgress 
                  ? 'border-primaryAccent/50' 
                  : 'border-cardBorder'
              }`}>
                <div className="flex flex-wrap justify-between items-start gap-2">
                  <div>
                    <div className="flex items-center space-x-2">
                      <h4 className="font-bold text-textPrimary text-base">{node.skill_name}</h4>
                      {node.is_rerouted && (
                        <span className="px-2 py-0.5 text-[10px] font-bold bg-warningAmber/20 text-warningAmber rounded-md border border-warningAmber/30 flex items-center">
                          <ShieldAlert className="w-3 h-3 mr-1" /> Rerouted Step
                        </span>
                      )}
                    </div>

                    {node.reroute_reason && (
                      <p className="text-xs text-warningAmber mt-1 italic">
                        ↳ {node.reroute_reason}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center space-x-3">
                    <span className="text-xs text-textMuted flex items-center">
                      <Clock className="w-3.5 h-3.5 mr-1" />
                      {node.estimated_hours}h
                    </span>
                    <span className={`px-2.5 py-1 text-xs font-bold rounded-lg uppercase ${
                      isCompleted ? 'bg-successGreen/15 text-successGreen' :
                      isInProgress ? 'bg-primaryAccent/15 text-primaryAccent' :
                      isNeedsRev ? 'bg-warningAmber/15 text-warningAmber' : 'bg-surfaceElevated text-textMuted'
                    }`}>
                      {node.status}
                    </span>
                  </div>
                </div>

                {isInProgress && (
                  <div className="mt-4 pt-3 border-t border-cardBorder flex justify-between items-center">
                    <span className="text-xs text-textMuted">Recommended Next Task: 25-min practice session</span>
                    <Button 
                      onClick={() => onNavigate('practice')}
                      variant="primary"
                      size="sm"
                      rightIcon={<ArrowRight className="w-3 h-3" />}
                    >
                      Take Diagnostic
                    </Button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
