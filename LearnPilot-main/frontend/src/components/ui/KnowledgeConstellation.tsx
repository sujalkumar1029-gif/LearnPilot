"use client";

import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { Badge } from './Badge';
import { Button } from './Button';

interface ConstellationNode {
  id: string;
  name: string;
  x: number;
  y: number;
  mastery: number;
  status: 'Mastered' | 'In Progress' | 'Weakness' | 'Locked';
}

export const KnowledgeConstellation: React.FC = () => {
  const [selectedNode, setSelectedNode] = useState<ConstellationNode | null>(null);

  const nodes: ConstellationNode[] = [
    { id: '1', name: 'Python', x: 80, y: 150, mastery: 91, status: 'Mastered' },
    { id: '2', name: 'NumPy/Pandas', x: 200, y: 80, mastery: 82, status: 'Mastered' },
    { id: '3', name: 'DSA & Recursion', x: 220, y: 220, mastery: 41, status: 'Weakness' },
    { id: '4', name: 'Statistics', x: 360, y: 120, mastery: 45, status: 'Weakness' },
    { id: '5', name: 'Machine Learning', x: 500, y: 180, mastery: 59, status: 'In Progress' },
    { id: '6', name: 'Deep Learning', x: 620, y: 250, mastery: 21, status: 'Locked' },
  ];

  const edges = [
    { from: '1', to: '2' },
    { from: '1', to: '3' },
    { from: '2', to: '4' },
    { from: '4', to: '5' },
    { from: '5', to: '6' },
  ];

  return (
    <div className="space-y-4">
      {/* SVG Spatial Star-Graph Constellation */}
      <div className="relative w-full h-80 bg-background border border-cardBorder rounded-3xl p-4 overflow-hidden shadow-large transition-colors duration-250">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-primaryAccent/15 via-transparent to-transparent pointer-events-none" />

        <svg className="w-full h-full">
          {/* Constellation Connecting Lines */}
          {edges.map((edge, idx) => {
            const start = nodes.find((n) => n.id === edge.from)!;
            const end = nodes.find((n) => n.id === edge.to)!;
            return (
              <line
                key={idx}
                x1={start.x}
                y1={start.y}
                x2={end.x}
                y2={end.y}
                stroke="var(--secondary)"
                strokeOpacity="0.4"
                strokeWidth="2"
                strokeDasharray="4 4"
                className="animate-pulse"
              />
            );
          })}

          {/* Star Nodes */}
          {nodes.map((node) => {
            const isSelected = selectedNode?.id === node.id;
            let nodeColor = 'var(--primary)';
            if (node.status === 'Mastered') nodeColor = 'var(--success)';
            if (node.status === 'Weakness') nodeColor = 'var(--warning)';
            if (node.status === 'Locked') nodeColor = 'var(--text-muted)';

            return (
              <g
                key={node.id}
                onClick={() => setSelectedNode(node)}
                className="cursor-pointer transition-transform hover:scale-125"
              >
                {/* Outer Star Glow */}
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={isSelected ? 16 : 12}
                  fill={nodeColor}
                  opacity={node.status === 'Weakness' ? 0.45 : 0.25}
                  className={node.status === 'Weakness' ? 'animate-ping' : ''}
                />
                {/* Inner Core Node */}
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={isSelected ? 8 : 6}
                  fill={nodeColor}
                  stroke="var(--text-primary)"
                  strokeWidth={isSelected ? 2 : 1}
                />
                {/* Node Label Text */}
                <text
                  x={node.x}
                  y={node.y + 24}
                  textAnchor="middle"
                  fill="var(--text-secondary)"
                  fontSize="11"
                  fontWeight="bold"
                  fontFamily="monospace"
                >
                  {node.name} ({node.mastery}%)
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Selected Star Node Telemetry Detail */}
      {selectedNode && (
        <div className="p-4 bg-card border border-cardBorder rounded-2xl space-y-2 animate-fade-in flex items-center justify-between transition-colors duration-250">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-sm font-black text-textPrimary">{selectedNode.name} Star Telemetry</span>
              <Badge variant={selectedNode.status === 'Mastered' ? 'emerald' : selectedNode.status === 'Weakness' ? 'amber' : 'blue'}>
                {selectedNode.status}
              </Badge>
            </div>
            <div className="text-xs text-textSecondary">
              BKT Calculated Mastery: <span className="font-bold text-textPrimary">{selectedNode.mastery}%</span>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={() => setSelectedNode(null)}>
            Close
          </Button>
        </div>
      )}
    </div>
  );
};
