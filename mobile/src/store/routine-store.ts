import { useSyncExternalStore } from 'react';

import { fromTemplate } from '@/features/tasks/demo-routine';
import { api } from '@/services/api';
import { send } from '@/services/send';
import type { DailyActivity, RoutineActivity } from '@/types/routine';
import { notice } from '@/utils/confirm';
import { completionBlock, fromDayKey, todayKey } from '@/utils/date';
import { newId } from '@/utils/id';

let routines: RoutineActivity[] = [];
let records: DailyActivity[] = [];
const listeners = new Set<() => void>();

// Days before this keep only their saved records, so routine edits can't rewrite history
const FIRST_LIVE_DAY = todayKey();

function emit() {
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function hydrateRoutines(nextRoutines: RoutineActivity[], nextRecords: DailyActivity[]) {
  routines = nextRoutines;
  records = nextRecords;
  emit();
}

const sameSlot = (a: DailyActivity, b: DailyActivity) =>
  a.id === b.id || (!!a.routineId && a.routineId === b.routineId && a.date === b.date);

// Saves a record locally, replacing the one in the same slot; a routine instance's slot is its routine + date
function putRecord(next: DailyActivity, previousId = next.id) {
  const index = records.findIndex((r) => r.id === previousId || sameSlot(r, next));
  records = index >= 0 ? records.map((r, i) => (i === index ? next : r)) : [...records, next];
  emit();
}

// The API clears optional fields with null or '' rather than by leaving them out
const CLEARABLE: Record<string, null | ''> = {
  startTime: null,
  endTime: null,
  completedAt: null,
  notes: '',
  location: '',
  description: '',
  missedDetails: '',
};

function toBody(patch: Record<string, unknown>) {
  const body: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(patch)) {
    if (value !== undefined) body[key] = value;
    else if (key in CLEARABLE) body[key] = CLEARABLE[key];
  }
  return body;
}

function sendActivity(id: string, request: Promise<DailyActivity>) {
  send(request, (saved) => putRecord(saved, id));
}

export function buildDay(date: string, allRoutines: RoutineActivity[], allRecords: DailyActivity[]) {
  const saved = allRecords.filter((r) => r.date === date);
  const weekday = fromDayKey(date).getDay();
  const generated =
    date >= FIRST_LIVE_DAY
      ? allRoutines
          .filter(
            (t) =>
              !t.paused && t.days.includes(weekday) && !saved.some((r) => r.routineId === t.id),
          )
          .map((t) => fromTemplate(t, date))
      : [];

  const position = (a: DailyActivity) => allRoutines.findIndex((t) => t.id === a.routineId);
  const all = [...saved, ...generated].filter((a) => !a.removed);
  const ordered = all
    .filter((a) => position(a) >= 0)
    .sort((a, b) => position(a) - position(b));
  all
    .filter((a) => position(a) < 0)
    .sort((a, b) => (a.startTime ?? '99').localeCompare(b.startTime ?? '99'))
    .forEach((extra) => {
      const at = ordered.findIndex(
        (a) => extra.startTime && a.startTime && a.startTime > extra.startTime,
      );
      if (at === -1) ordered.push(extra);
      else ordered.splice(at, 0, extra);
    });
  return ordered;
}

function findActivity(
  id: string | undefined,
  allRoutines: RoutineActivity[] = routines,
  allRecords: DailyActivity[] = records,
) {
  if (!id) return undefined;
  const [routineId, date] = id.split('@');
  const saved = allRecords.find((r) => r.id === id || (date && r.routineId === routineId && r.date === date));
  if (saved) return saved;
  const template = allRoutines.find((t) => t.id === routineId);
  return template && date ? fromTemplate(template, date) : undefined;
}

export function useRoutines() {
  return useSyncExternalStore(subscribe, () => routines, () => routines);
}

export function useRecords() {
  return useSyncExternalStore(subscribe, () => records, () => records);
}

export function useRoutine(id: string | undefined) {
  return useSyncExternalStore(subscribe, () => routines.find((t) => t.id === id), () => routines.find((t) => t.id === id));
}

export function useDay(date: string) {
  return buildDay(date, useRoutines(), useRecords());
}

export function useActivity(id: string | undefined) {
  return findActivity(id, useRoutines(), useRecords());
}

function applyLocal(id: string, patch: Partial<DailyActivity>) {
  const current = findActivity(id);
  if (!current) return undefined;
  putRecord({ ...current, ...patch });
  return current;
}

export function updateActivity(id: string, patch: Partial<DailyActivity>) {
  const current = applyLocal(id, patch);
  if (!current) return;
  const target = current.id;
  if (patch.status === 'missed' && patch.missedReason) {
    sendActivity(
      target,
      api('POST', `/activities/${target}/miss`, { reason: patch.missedReason, details: patch.missedDetails }),
    );
  } else {
    const { rescheduledTo: _r, missedReason, ...rest } = patch;
    sendActivity(
      target,
      api('PATCH', `/activities/${target}`, toBody({ ...rest, ...(missedReason && { missedReason }) })),
    );
  }
}

export function toggleComplete(id: string) {
  const current = findActivity(id);
  if (!current) return;
  const blocked = current.status !== 'completed' && completionBlock(current.date, current.startTime, current.endTime);
  if (blocked) {
    notice('Not in its time window', blocked);
    return;
  }
  sendActivity(current.id, api('POST', `/activities/${current.id}/toggle-complete`));
  applyLocal(
    id,
    current.status === 'completed'
      ? { status: 'pending', completedAt: undefined }
      : {
          status: 'completed',
          completedAt: new Date().toISOString(),
          missedReason: undefined,
          missedDetails: undefined,
          rescheduledTo: undefined,
        },
  );
}

function addLocalOneTime(activity: Omit<DailyActivity, 'id' | 'status' | 'photos'>) {
  const clientId = newId('a');
  records = [...records, { ...activity, id: clientId, status: 'pending', photos: [] }];
  emit();
  return clientId;
}

export function addOneTimeActivity(activity: Omit<DailyActivity, 'id' | 'status' | 'photos'>) {
  const clientId = addLocalOneTime(activity);
  sendActivity(clientId, api('POST', '/activities', { ...activity, clientId }));
}

// A routine instance is hidden for that date only; the template keeps generating other days
export function deleteActivity(id: string) {
  const current = findActivity(id);
  if (!current) return;
  if (current.routineId) applyLocal(id, { removed: true });
  else {
    records = records.filter((r) => r.id !== current.id);
    emit();
  }
  send(api('DELETE', `/activities/${current.id}`));
}

export function rescheduleActivity(id: string, date: string, startTime: string) {
  const current = findActivity(id);
  if (!current) return;
  applyLocal(id, {
    status: 'rescheduled',
    rescheduledTo: `${date}T${startTime}`,
    completedAt: undefined,
    missedReason: undefined,
    missedDetails: undefined,
  });
  const movedId = addLocalOneTime({
    date,
    title: current.title,
    description: current.description,
    category: current.category,
    startTime,
    icon: current.icon,
    tone: current.tone,
    notesEnabled: current.notesEnabled,
    photosEnabled: current.photosEnabled,
  });
  send(
    api<{ original: DailyActivity; moved: DailyActivity }>('POST', `/activities/${current.id}/reschedule`, {
      date,
      startTime,
    }),
    ({ original, moved }) => {
      putRecord(original, current.id);
      putRecord(moved, movedId);
    },
  );
}

function setRoutines(next: RoutineActivity[]) {
  routines = next;
  emit();
}

export function addRoutine(routine: Omit<RoutineActivity, 'id' | 'paused'>) {
  const clientId = newId('r');
  setRoutines([...routines, { ...routine, id: clientId, paused: false }]);
  send(api<RoutineActivity>('POST', '/routines', toBody({ ...routine, clientId })), (saved) =>
    setRoutines(routines.map((t) => (t.id === clientId ? saved : t))),
  );
}

export function updateRoutine(id: string, patch: Partial<RoutineActivity>) {
  setRoutines(routines.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  send(api<RoutineActivity>('PATCH', `/routines/${id}`, toBody(patch)), (saved) =>
    setRoutines(routines.map((t) => (t.id === id ? saved : t))),
  );
}

export function deleteRoutine(id: string) {
  setRoutines(routines.filter((t) => t.id !== id));
  send(api('DELETE', `/routines/${id}`));
}

export function moveRoutine(id: string, delta: -1 | 1) {
  const from = routines.findIndex((t) => t.id === id);
  const to = from + delta;
  if (from < 0 || to < 0 || to >= routines.length) return;
  const next = [...routines];
  [next[from], next[to]] = [next[to], next[from]];
  setRoutines(next);
  send(api<RoutineActivity[]>('POST', `/routines/${id}/move`, { delta }), setRoutines);
}

export function copyRoutineDay(fromDay: number, toDay: number) {
  routines = routines.map((t) => {
    const others = t.days.filter((d) => d !== toDay);
    return { ...t, days: t.days.includes(fromDay) ? [...others, toDay] : others };
  });
  emit();
  send(api<RoutineActivity[]>('POST', '/routines/copy-day', { fromDay, toDay }), setRoutines);
}
