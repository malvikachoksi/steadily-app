import type { DailyActivity, RoutineActivity } from '@/types/routine';

export function fromTemplate(t: RoutineActivity, date: string): DailyActivity {
  return {
    id: `${t.id}@${date}`,
    date,
    routineId: t.id,
    title: t.title,
    description: t.description,
    category: t.category,
    startTime: t.startTime,
    endTime: t.endTime,
    icon: t.icon,
    tone: t.tone,
    notesEnabled: t.notesEnabled,
    photosEnabled: t.photosEnabled,
    status: 'pending',
    photos: [],
  };
}
