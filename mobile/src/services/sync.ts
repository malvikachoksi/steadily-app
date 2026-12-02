import { api } from '@/services/api';
import { setReload } from '@/services/send';
import { hydrateExpenses } from '@/store/expenses-store';
import { hydrateJournal } from '@/store/journal-store';
import { hydrateMeals } from '@/store/meals-store';
import { hydrateMoods } from '@/store/mood-store';
import { hydrateNotifications } from '@/store/notifications-store';
import { hydrateProfile } from '@/store/profile-store';
import { hydrateReviews } from '@/store/review-store';
import { hydrateRoutines } from '@/store/routine-store';

const STALE_MS = 5 * 60 * 1000;

let inFlight: Promise<void> | null = null;
let lastSync = 0;

// Every screen reads from the stores, so the whole app is filled by this one request
export function syncAll() {
  inFlight ??= api<SyncPayload>('GET', '/sync')
    .then((data) => {
      hydrateProfile(data.user);
      hydrateRoutines(data.routines, data.activities);
      hydrateExpenses(data.expenses);
      hydrateMoods(data.moods);
      hydrateJournal(data.journal);
      hydrateMeals(data.meals);
      hydrateReviews(data.reviews);
      hydrateNotifications(data.notifications.items);
      lastSync = Date.now();
    })
    .finally(() => {
      inFlight = null;
    });
  return inFlight;
}

export function syncIfStale() {
  if (Date.now() - lastSync < STALE_MS) return Promise.resolve();
  return syncAll();
}

export function resetSync() {
  lastSync = 0;
}

setReload(syncAll);

type SyncPayload = {
  user: Parameters<typeof hydrateProfile>[0];
  routines: Parameters<typeof hydrateRoutines>[0];
  activities: Parameters<typeof hydrateRoutines>[1];
  expenses: Parameters<typeof hydrateExpenses>[0];
  moods: Parameters<typeof hydrateMoods>[0];
  journal: Parameters<typeof hydrateJournal>[0];
  meals: Parameters<typeof hydrateMeals>[0];
  reviews: Parameters<typeof hydrateReviews>[0];
  notifications: { items: Parameters<typeof hydrateNotifications>[0] };
};
