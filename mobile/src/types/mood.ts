export type MoodKey = 'great' | 'good' | 'okay' | 'low' | 'bad';

export type DailyMood = {
  date: string;
  mood: MoodKey;
  emotions: string[];
  description: string;
  photos: string[];
};
