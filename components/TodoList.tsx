import React, { useState } from 'react';
import { Task, TaskStatus, SubTask } from '../types';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Check, Trash2, Sparkles, GripVertical, ChevronRight, ChevronDown } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { generateSubTasks } from '../services/geminiService';

interface TodoListProps {
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
}

export const TodoList: React.FC<TodoListProps> = ({ tasks, setTasks }) => {
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [loadingAi, setLoadingAi] = useState<string | null>(null); // Task ID loading
  const [expandedTask, setExpandedTask] = useState<string | null>(null);

  const addTask = () => {
    if (!newTaskTitle.trim()) return;
    const newTask: Task = {
      id: uuidv4(),
      title: newTaskTitle,
      status: TaskStatus.TODO,
      createdAt: Date.now(),
    };
    setTasks(prev => [...prev, newTask]);
    setNewTaskTitle('');
  };

  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const updateStatus = (id: string, newStatus: TaskStatus) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, status: newStatus } : t));
  };

  const handleAiBreakdown = async (task: Task) => {
    if (task.subTasks && task.subTasks.length > 0) {
      setExpandedTask(expandedTask === task.id ? null : task.id);
      return;
    }

    setLoadingAi(task.id);
    const subTasks = await generateSubTasks(task.title);
    setTasks(prev => prev.map(t => t.id === task.id ? { ...t, subTasks, aiGenerated: true } : t));
    setLoadingAi(null);
    setExpandedTask(task.id);
  };

  const toggleSubTask = (taskId: string, subTaskId: string) => {
    setTasks(prev => prev.map(t => {
      if (t.id !== taskId) return t;
      const updatedSub = t.subTasks?.map(st => st.id === subTaskId ? { ...st, completed: !st.completed } : st);
      return { ...t, subTasks: updatedSub };
    }));
  };

  const Column = ({ status, title, icon: Icon }: { status: TaskStatus, title: string, icon: any }) => {
    const columnTasks = tasks.filter(t => t.status === status);

    return (
      <div className="flex flex-col bg-slate-850/50 rounded-xl p-4 border border-slate-700/50 h-[600px]">
        <div className="flex items-center gap-2 mb-4 text-slate-300 font-semibold">
          <Icon size={18} />
          <h3>{title}</h3>
          <span className="ml-auto text-xs bg-slate-700 px-2 py-0.5 rounded-full text-slate-400">
            {columnTasks.length}
          </span>
        </div>
        
        <div className="flex-1 overflow-y-auto pr-2 space-y-3 custom-scrollbar">
          <AnimatePresence mode='popLayout'>
            {columnTasks.map(task => (
              <motion.div
                key={task.id}
                layoutId={task.id}
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                className={`group relative p-3 rounded-lg border cursor-grab active:cursor-grabbing
                  ${task.status === TaskStatus.DONE ? 'bg-slate-900/50 border-slate-800 opacity-75' : 'bg-slate-800 border-slate-700 hover:border-primary-500/50'}
                  transition-colors shadow-sm`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <p className={`text-sm font-medium ${task.status === TaskStatus.DONE ? 'line-through text-slate-500' : 'text-slate-200'}`}>
                      {task.title}
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    {status !== TaskStatus.DONE && (
                      <button 
                        onClick={() => handleAiBreakdown(task)}
                        className={`p-1 hover:bg-slate-700 rounded text-purple-400 transition-colors ${loadingAi === task.id ? 'animate-pulse' : ''}`}
                        title="AI Breakdown"
                      >
                        <Sparkles size={14} />
                      </button>
                    )}
                    <button onClick={() => deleteTask(task.id)} className="p-1 hover:bg-red-500/20 hover:text-red-400 rounded text-slate-500 transition-colors">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                {/* Subtasks Area */}
                <AnimatePresence>
                  {expandedTask === task.id && task.subTasks && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="mt-3 pl-2 border-l-2 border-slate-700 space-y-1 overflow-hidden"
                    >
                      {task.subTasks.map(st => (
                        <div key={st.id} className="flex items-center gap-2 text-xs text-slate-400 cursor-pointer" onClick={() => toggleSubTask(task.id, st.id)}>
                          <div className={`w-3 h-3 rounded-full border ${st.completed ? 'bg-primary-500 border-primary-500' : 'border-slate-600'}`} />
                          <span className={st.completed ? 'line-through' : ''}>{st.title}</span>
                        </div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Simple Drag-like controls for column switching since full DnD is complex in one file */}
                <div className="mt-3 flex justify-between items-center pt-2 border-t border-slate-700/50">
                   {status !== TaskStatus.TODO && (
                     <button onClick={() => updateStatus(task.id, TaskStatus.TODO)} className="text-[10px] text-slate-500 hover:text-slate-300">← Todo</button>
                   )}
                   <div className="flex-1"></div>
                   {status === TaskStatus.TODO && (
                      <button onClick={() => updateStatus(task.id, TaskStatus.IN_PROGRESS)} className="text-[10px] text-blue-400 hover:text-blue-300">Start →</button>
                   )}
                   {status === TaskStatus.IN_PROGRESS && (
                      <button onClick={() => updateStatus(task.id, TaskStatus.DONE)} className="text-[10px] text-green-400 hover:text-green-300">Complete →</button>
                   )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex gap-2 mb-6">
        <input
          type="text"
          value={newTaskTitle}
          onChange={(e) => setNewTaskTitle(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addTask()}
          placeholder="Add a new task..."
          className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary-500 transition-colors"
        />
        <button
          onClick={addTask}
          className="bg-primary-600 hover:bg-primary-500 text-white rounded-lg px-4 py-2 transition-colors flex items-center gap-2"
        >
          <Plus size={20} />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 flex-1">
        <Column status={TaskStatus.TODO} title="To Do" icon={GripVertical} />
        <Column status={TaskStatus.IN_PROGRESS} title="In Progress" icon={ChevronRight} />
        <Column status={TaskStatus.DONE} title="Done" icon={Check} />
      </div>
    </div>
  );
};