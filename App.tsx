import React, { useState, useEffect } from 'react';
import { TodoList } from './components/TodoList';
import { PomodoroTimer } from './components/PomodoroTimer';
import { HabitTracker } from './components/HabitTracker';
import { WeatherWidget } from './components/WeatherWidget';
import { Task, Habit, PomodoroSession } from './types';
import { getMotivation } from './services/geminiService';
import { LayoutDashboard, Sparkles } from 'lucide-react';

// Load initial state from localStorage
const loadFromStorage = <T,>(key: string, defaultVal: T): T => {
  const stored = localStorage.getItem(key);
  return stored ? JSON.parse(stored) : defaultVal;
};

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(() => loadFromStorage('tasks', []));
  const [habits, setHabits] = useState<Habit[]>(() => loadFromStorage('habits', [
    { id: '1', name: 'Read 30 mins', streak: 0, completedDates: [], color: 'bg-blue-500' },
    { id: '2', name: 'Exercise', streak: 0, completedDates: [], color: 'bg-green-500' }
  ]));
  const [sessions, setSessions] = useState<PomodoroSession[]>(() => loadFromStorage('sessions', []));
  const [motivation, setMotivation] = useState<string>("Ready to be productive?");

  // Persistence effects
  useEffect(() => localStorage.setItem('tasks', JSON.stringify(tasks)), [tasks]);
  useEffect(() => localStorage.setItem('habits', JSON.stringify(habits)), [habits]);
  useEffect(() => localStorage.setItem('sessions', JSON.stringify(sessions)), [sessions]);

  // Request permissions on mount
  useEffect(() => {
    if ('Notification' in window) Notification.requestPermission();
  }, []);

  const handleSessionComplete = async (session: PomodoroSession) => {
    const newSessions = [...sessions, session];
    setSessions(newSessions);
    
    // AI Motivation trigger
    const todaySessions = newSessions.filter(s => {
        const d = new Date(s.timestamp);
        const now = new Date();
        return d.getDate() === now.getDate() && d.getMonth() === now.getMonth();
    }).length;
    
    const quote = await getMotivation(todaySessions);
    setMotivation(quote);
  };

  return (
    <div className="min-h-screen p-4 md:p-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-400 to-purple-400 flex items-center gap-3">
            <LayoutDashboard className="text-primary-500" />
            FlowState
          </h1>
          <p className="text-slate-400 mt-1">Your personal productivity command center</p>
        </div>
        
        {/* AI Quote Banner */}
        <div className="bg-slate-800/50 border border-slate-700/50 rounded-lg px-4 py-3 flex items-center gap-3 max-w-md">
          <Sparkles className="text-yellow-400 shrink-0" size={20} />
          <p className="text-sm text-slate-300 italic">"{motivation}"</p>
        </div>
      </header>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Timer & Weather & Habits (Sticky on desktop) */}
        <div className="lg:col-span-4 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-6">
            <WeatherWidget />
            <PomodoroTimer onSessionComplete={handleSessionComplete} />
          </div>
          <HabitTracker habits={habits} setHabits={setHabits} />
          
          {/* Mini Stats */}
          <div className="bg-slate-850/50 rounded-xl p-4 border border-slate-700/50">
             <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-2">Session Stats</h3>
             <div className="text-2xl font-mono text-white">
               {sessions.length} <span className="text-sm text-slate-500">sessions total</span>
             </div>
          </div>
        </div>

        {/* Right Column: Todo List (Main Focus) */}
        <div className="lg:col-span-8 h-[800px] lg:h-auto flex flex-col">
           <div className="flex-1 bg-slate-900/20 rounded-2xl border border-slate-800/50 p-1">
             <TodoList tasks={tasks} setTasks={setTasks} />
           </div>
        </div>

      </div>
    </div>
  );
}