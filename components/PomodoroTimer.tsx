import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Play, Pause, RotateCcw, Coffee, Brain } from 'lucide-react';
import { PomodoroSession } from '../types';

const FULL_DASH_ARRAY = 283;
const WORK_TIME = 25 * 60;
const BREAK_TIME = 5 * 60;

interface PomodoroTimerProps {
  onSessionComplete: (session: PomodoroSession) => void;
}

export const PomodoroTimer: React.FC<PomodoroTimerProps> = ({ onSessionComplete }) => {
  const [timeLeft, setTimeLeft] = useState(WORK_TIME);
  const [isActive, setIsActive] = useState(false);
  const [mode, setMode] = useState<'WORK' | 'BREAK'>('WORK');
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isActive && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      handleTimerComplete();
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive, timeLeft]);

  const handleTimerComplete = () => {
    setIsActive(false);
    if (Notification.permission === "granted") {
        new Notification(mode === 'WORK' ? "Focus Session Complete!" : "Break Over!");
    }
    
    if (mode === 'WORK') {
        onSessionComplete({
            id: Date.now().toString(),
            duration: 25,
            timestamp: Date.now(),
            type: 'WORK'
        });
        setMode('BREAK');
        setTimeLeft(BREAK_TIME);
    } else {
        setMode('WORK');
        setTimeLeft(WORK_TIME);
    }
  };

  const toggleTimer = () => setIsActive(!isActive);
  
  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(mode === 'WORK' ? WORK_TIME : BREAK_TIME);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Calculate circle progress
  const totalTime = mode === 'WORK' ? WORK_TIME : BREAK_TIME;
  const timeFraction = timeLeft / totalTime;
  const circleDashoffset = `${(FULL_DASH_ARRAY - (timeFraction * FULL_DASH_ARRAY)).toFixed(0)}`;

  return (
    <div className="bg-slate-850/50 rounded-xl p-6 border border-slate-700/50 flex flex-col items-center justify-center relative overflow-hidden">
        {/* Dynamic Background Pulse */}
        {isActive && (
            <motion.div 
                animate={{ scale: [1, 1.05, 1], opacity: [0.05, 0.1, 0.05] }}
                transition={{ duration: 2, repeat: Infinity }}
                className={`absolute inset-0 rounded-xl ${mode === 'WORK' ? 'bg-primary-500' : 'bg-green-500'}`}
            />
        )}

      <div className="relative w-48 h-48 mb-6">
        {/* Ring SVG */}
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r="45"
            className="stroke-slate-700 fill-none"
            strokeWidth="4"
          />
          <motion.circle
            cx="50"
            cy="50"
            r="45"
            className={`fill-none ${mode === 'WORK' ? 'stroke-primary-500' : 'stroke-green-500'}`}
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={FULL_DASH_ARRAY}
            animate={{ strokeDashoffset: circleDashoffset }}
            transition={{ duration: 1, ease: "linear" }}
          />
        </svg>
        
        <div className="absolute inset-0 flex flex-col items-center justify-center">
            <motion.div
                key={mode}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-slate-400 mb-1"
            >
                {mode === 'WORK' ? <Brain size={20} /> : <Coffee size={20} />}
            </motion.div>
            <span className="text-4xl font-bold font-mono text-white tracking-wider">
                {formatTime(timeLeft)}
            </span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button
          onClick={toggleTimer}
          className={`p-4 rounded-full text-white transition-all transform hover:scale-105 active:scale-95 shadow-lg ${
            isActive 
              ? 'bg-slate-700 hover:bg-slate-600' 
              : mode === 'WORK' ? 'bg-primary-600 hover:bg-primary-500' : 'bg-green-600 hover:bg-green-500'
          }`}
        >
          {isActive ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" className="ml-1" />}
        </button>
        
        <button
          onClick={resetTimer}
          className="p-3 rounded-full bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
        >
          <RotateCcw size={20} />
        </button>
      </div>
      
      <p className="mt-4 text-sm text-slate-500">
        {mode === 'WORK' ? 'Focus Time' : 'Take a Break'}
      </p>
    </div>
  );
};