"use client";

import React, { useState, useEffect } from 'react';
import { Clock, Play, Pause, RotateCcw, CheckCircle2, Flame, Sparkles } from 'lucide-react';
import { Modal } from './Modal';
import { Button } from './Button';
import { Badge } from './Badge';

interface FocusModeModalProps {
  isOpen: boolean;
  onClose: () => void;
  topicName?: string;
}

export const FocusModeModal: React.FC<FocusModeModalProps> = ({
  isOpen,
  onClose,
  topicName = 'Recursion & Base Conditions',
}) => {
  const [secondsLeft, setSecondsLeft] = useState(25 * 60); // 25 min default
  const [isActive, setIsActive] = useState(false);
  const [sessionCompleted, setSessionCompleted] = useState(false);
  const [reflection, setReflection] = useState('');

  useEffect(() => {
    let timer: any = null;
    if (isActive && secondsLeft > 0) {
      timer = setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    } else if (secondsLeft === 0) {
      setIsActive(false);
      setSessionCompleted(true);
    }
    return () => clearInterval(timer);
  }, [isActive, secondsLeft]);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleFinish = () => {
    setSessionCompleted(false);
    setIsActive(false);
    setSecondsLeft(25 * 60);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidth="md">
      <div className="text-center space-y-6 py-4">
        {!sessionCompleted ? (
          <>
            <div className="space-y-1">
              <Badge variant="blue" pulse dot>Deep Focus Session</Badge>
              <h3 className="text-lg font-bold text-white mt-1">{topicName}</h3>
              <p className="text-xs text-slate-400">Distraction-free study mode</p>
            </div>

            <div className="my-6">
              <div className="text-5xl font-extrabold text-white font-mono tracking-wider">
                {formatTime(secondsLeft)}
              </div>
            </div>

            <div className="flex items-center justify-center gap-3">
              <Button
                variant={isActive ? 'secondary' : 'gradient'}
                onClick={() => setIsActive(!isActive)}
                leftIcon={isActive ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              >
                {isActive ? 'Pause Session' : 'Start Timer'}
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setIsActive(false);
                  setSecondsLeft(25 * 60);
                }}
                leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
              >
                Reset
              </Button>
            </div>
          </>
        ) : (
          <div className="space-y-4 text-left">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-6 h-6 text-emerald-400" />
              <h3 className="text-base font-bold text-white">Focus Session Complete! (+50 XP)</h3>
            </div>
            <p className="text-xs text-slate-300">
              What did you learn or accomplish during this 25-minute focus session?
            </p>
            <textarea
              value={reflection}
              onChange={(e) => setReflection(e.target.value)}
              rows={3}
              placeholder="e.g. Mastered recursion base cases and completed 3 practice problems..."
              className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
            />
            <Button variant="gradient" className="w-full" onClick={handleFinish}>
              Log Reflection & Finish
            </Button>
          </div>
        )}
      </div>
    </Modal>
  );
};
