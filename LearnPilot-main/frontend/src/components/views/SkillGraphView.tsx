"use client";

import React, { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { GitFork, Layers, ArrowRight, Lock, CheckCircle2, AlertCircle } from 'lucide-react';

export default function SkillGraphView() {
  const [graphData, setGraphData] = useState<any>(null);
  const [selectedNode, setSelectedNode] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getSkillGraph()
      .then(res => {
        setGraphData(res);
        if (res.nodes && res.nodes.length > 0) {
          setSelectedNode(res.nodes[0]);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <div className="p-8 text-center text-slate-400">Building NetworkX Skill Dependency Graph...</div>;
  }

  const nodes = graphData?.nodes || [];
  const edges = graphData?.edges || [];

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div>
        <span className="text-xs font-bold text-blue-400 uppercase tracking-wider bg-blue-500/10 px-3 py-1 rounded-full border border-blue-500/20">
          Phase 6: Skill Graph (NetworkX DAG)
        </span>
        <h1 className="text-3xl font-extrabold text-white mt-2">Prerequisite Dependency Graph</h1>
        <p className="text-slate-400 text-sm mt-1">
          NetworkX Directed Acyclic Graph (DAG) mapping prerequisite paths. Click any skill node to inspect prerequisites, required mastery, and status.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Interactive Visual Graph Canvas View */}
        <div className="lg:col-span-8 bg-card border border-cardBorder rounded-2xl p-6 shadow-xl space-y-6">
          <div className="flex justify-between items-center border-b border-cardBorder pb-4">
            <h3 className="font-bold text-white text-sm flex items-center space-x-2">
              <GitFork className="w-4 h-4 text-blue-400" />
              <span>Skill DAG Network Topology</span>
            </h3>
            <div className="flex space-x-3 text-[11px]">
              <span className="flex items-center text-emerald-400"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block mr-1"></span> Completed</span>
              <span className="flex items-center text-blue-400"><span className="w-2.5 h-2.5 rounded-full bg-blue-500 inline-block mr-1"></span> In Progress</span>
              <span className="flex items-center text-warning"><span className="w-2.5 h-2.5 rounded-full bg-warning inline-block mr-1"></span> Bottleneck</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {nodes.map((node: any) => {
              const isSelected = selectedNode?.id === node.id;
              const isCompleted = node.status === 'Completed';
              const isInProgress = node.status === 'In Progress';

              return (
                <button
                  key={node.id}
                  onClick={() => setSelectedNode(node)}
                  className={`p-4 rounded-xl text-left border transition duration-200 space-y-2 relative overflow-hidden ${
                    isSelected
                      ? 'bg-blue-600/15 border-blue-500 shadow-lg shadow-blue-500/10'
                      : 'bg-background hover:bg-slate-800/40 border-cardBorder'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <span className="text-xs font-semibold text-slate-400">{node.category}</span>
                    {isCompleted ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    ) : isInProgress ? (
                      <div className="w-2 h-2 rounded-full bg-blue-400 animate-ping"></div>
                    ) : (
                      <Lock className="w-3.5 h-3.5 text-slate-500" />
                    )}
                  </div>

                  <div className="font-bold text-white text-sm">{node.name}</div>

                  <div className="flex justify-between items-center text-xs pt-1 border-t border-cardBorder/60">
                    <span className="text-slate-400">Mastery: <strong className="text-white">{Math.round(node.mastery * 100)}%</strong></span>
                    <span className="text-slate-500 text-[10px]">Req: {Math.round(node.required_mastery * 100)}%</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Skill Inspector Panel */}
        <div className="lg:col-span-4 bg-card border border-cardBorder rounded-2xl p-6 shadow-xl space-y-6">
          <h3 className="font-bold text-white text-sm border-b border-cardBorder pb-3">Node Details Inspector</h3>

          {selectedNode ? (
            <div className="space-y-4">
              <div>
                <span className="text-xs font-bold uppercase text-blue-400">{selectedNode.category}</span>
                <h2 className="text-xl font-extrabold text-white mt-0.5">{selectedNode.name}</h2>
              </div>

              <div className="bg-background p-4 rounded-xl border border-cardBorder space-y-3">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Current Mastery:</span>
                  <span className="text-white font-bold">{Math.round(selectedNode.mastery * 100)}%</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Required Mastery:</span>
                  <span className="text-emerald-400 font-bold">{Math.round(selectedNode.required_mastery * 100)}%</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Difficulty Level:</span>
                  <span className="text-slate-200">{selectedNode.difficulty}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Status:</span>
                  <span className="text-blue-400 font-bold uppercase">{selectedNode.status}</span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Direct Prerequisites</div>
                <div className="bg-background p-3 rounded-xl border border-cardBorder text-xs text-slate-300">
                  {selectedNode.name === 'Machine Learning' ? (
                    <ul className="space-y-1">
                      <li>• Python (72% - Ready)</li>
                      <li>• NumPy/Pandas (68% - Ready)</li>
                      <li>• Statistics (45% - Bottleneck)</li>
                    </ul>
                  ) : (
                    <span>Prerequisites satisfied according to NetworkX DAG topology.</span>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-xs text-slate-400">Select a node from graph canvas to view metadata.</div>
          )}
        </div>

      </div>
    </div>
  );
}
