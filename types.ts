
export enum Priority {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High'
}

export interface Task {
  id: string;
  title: string;
  subject: string;
  dueDate: string;
  priority: Priority;
  completed: boolean;
  breakdown?: string[];
}

export interface UserStats {
  xp: number;
  level: number;
  streak: number;
}
