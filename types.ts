export enum TaskStatus {
  TODO = 'TODO',
  IN_PROGRESS = 'IN_PROGRESS',
  DONE = 'DONE',
}

export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  createdAt: number;
  subTasks?: SubTask[];
  aiGenerated?: boolean;
}

export interface Habit {
  id: string;
  name: string;
  streak: number;
  completedDates: string[]; // ISO Date strings YYYY-MM-DD
  color: string;
}

export interface WeatherData {
  temperature: number;
  weatherCode: number; // WMO code
  isDay: boolean;
  windSpeed: number;
}

export interface PomodoroSession {
  id: string;
  duration: number; // in minutes
  timestamp: number;
  type: 'WORK' | 'BREAK';
}