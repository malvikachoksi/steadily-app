import type { IconName, TaskTone } from '@/types/task';

export type ActivityStatus = 'pending' | 'completed' | 'missed' | 'skipped' | 'rescheduled';

// Reusable template. Editing it never touches DailyActivity records already saved.
export type RoutineActivity = {
  id: string;
  title: string;
  description: string;
  category: string;
  startTime?: string;
  endTime?: string;
  // 0 = Sunday … 6 = Saturday
  days: number[];
  reminder: boolean;
  icon: IconName;
  tone: TaskTone;
  notesEnabled: boolean;
  photosEnabled: boolean;
  paused: boolean;
};

export type DailyActivity = {
  id: string;
  date: string;
  routineId?: string;
  title: string;
  description: string;
  category: string;
  startTime?: string;
  endTime?: string;
  icon: IconName;
  tone: TaskTone;
  notesEnabled: boolean;
  photosEnabled: boolean;
  status: ActivityStatus;
  completedAt?: string;
  notes?: string;
  photos: string[];
  location?: string;
  missedReason?: string;
  missedDetails?: string;
  rescheduledTo?: string;
  removed?: boolean;
};
