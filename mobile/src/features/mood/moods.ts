import type { MoodKey } from '@/types/mood';

export const moodOptions: { key: MoodKey; emoji: string; label: string; score: number }[] = [
  { key: 'great', emoji: '😄', label: 'Great', score: 5 },
  { key: 'good', emoji: '😊', label: 'Good', score: 4 },
  { key: 'okay', emoji: '😐', label: 'Okay', score: 3 },
  { key: 'low', emoji: '😔', label: 'Low', score: 2 },
  { key: 'bad', emoji: '😣', label: 'Bad', score: 1 },
];

export const moodByKey = Object.fromEntries(moodOptions.map((m) => [m.key, m])) as Record<
  MoodKey,
  (typeof moodOptions)[number]
>;

export const emotionOptions = ['Happy', 'Relaxed', 'Stressed', 'Productive', 'Tired', 'Motivated', 'Calm', 'Anxious'];
