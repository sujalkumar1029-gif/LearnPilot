"use client";

import React, { useEffect, useState } from 'react';
import { RefreshCcw, CheckCircle2, ArrowRight, Navigation } from 'lucide-react';
import { Modal } from './Modal';
import { Button } from './Button';
import { Badge } from './Badge';

interface GPSRecalculatingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GPSRecalculatingModal: React.FC<GPSRecalculatingModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [isCalculating, setIsCalculating] = useState(true);

  useEffect(() => {
    if (isOpen) {
      setIsCalculating(true);
      const timer = setTimeout(() => setIsCalculating(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidth="md">
      <div className="text-center py-6 space-y-5">
        {isCalculating ? (
          <>
            <div className="w-16 h-16 rounded-2xl bg-blue-600/20 border border-blue-500/40 flex items-center justify-center mx-auto text-blue-400">
              <RefreshCcw className="w-8 h-8 animate-spin" />
            </div>
            <div className="space-y-1">
              <Badge variant="blue" pulse dot>AI Rerouting Engine</Badge>
              <h3 className="text-xl font-black text-white font-mono tracking-wider animate-pulse">
                ↻ RECALCULATING ROUTE...
              </h3>
              <p className="text-xs text-slate-400">
                Evaluating updated BKT confidence vectors and prerequisite DAG dependencies...
              </p>
            </div>
          </>
        ) : (
          <div className="space-y-4 text-left animate-fade-in">
            <div className="flex items-center gap-2 p-3 bg-emerald-950/40 border border-emerald-500/30 rounded-xl">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <div>
                <div className="text-xs font-extrabold text-emerald-400 uppercase font-mono">Route Updated Successfully</div>
                <div className="text-xs text-white font-bold">New Optimal Learning Route Applied</div>
              </div>
            </div>

            <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl space-y-2 text-xs">
              <div className="font-bold text-amber-400 flex items-center gap-1">
                <Navigation className="w-3.5 h-3.5" /> Reroute Rationale:
              </div>
              <p className="text-slate-300 leading-relaxed">
                "Inserted Statistics & ML Evaluation before Deep Learning due to prerequisite friction score. Saved <span className="text-emerald-400 font-bold">3 weeks</span> of estimated study time."
              </p>
            </div>

            <Button variant="gradient" className="w-full" onClick={onClose} rightIcon={<ArrowRight className="w-4 h-4" />}>
              Accept New Route
            </Button>
          </div>
        )}
      </div>
    </Modal>
  );
};
