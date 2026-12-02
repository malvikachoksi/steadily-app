import type { AppData } from '@/features/insights/insights';
import { useExpenses } from '@/store/expenses-store';
import { useJournal } from '@/store/journal-store';
import { useMoods } from '@/store/mood-store';
import { useRecords, useRoutines } from '@/store/routine-store';

export function useAppData(): AppData {
  return {
    routines: useRoutines(),
    records: useRecords(),
    expenses: useExpenses(),
    moods: useMoods(),
    journal: useJournal(),
  };
}
