
export enum TaskStatus {
  TODO = 'TODO',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED'
}

export enum TaskPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH'
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string;
  category: string;
  tags: string[];
}

export interface Event {
  id: string;
  title: string;
  description?: string;
  date: string;
  time: string;
  location?: string;
  tags: string[];
  color: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  updatedAt: string;
  color?: string;
  tags: string[];
  isPinned?: boolean;
}

export interface TimerPreset {
  id: string;
  label: string;
  duration: number; // in minutes
}

export type ViewType = 'dashboard' | 'notes' | 'calendar' | 'timer' | 'settings';
