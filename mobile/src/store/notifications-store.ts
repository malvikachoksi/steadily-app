import { useSyncExternalStore } from 'react';

import type { AppNotification } from '@/features/reminders/mock-notifications';
import { api } from '@/services/api';
import { send } from '@/services/send';
import { colors, themed } from '@/theme';
import type { IconName, TaskTone } from '@/types/task';
import { dayKey, formatTime, shiftDay, todayKey } from '@/utils/date';

export type ServerNotification = {
  id: string;
  category: string;
  message: string;
  icon: IconName;
  tone: TaskTone;
  read: boolean;
  createdAt: string;
};

const TONE_COLORS: Record<TaskTone, Pick<AppNotification, 'iconBg' | 'iconColor'>> = themed(() => ({
  primary: { iconBg: colors.primaryFixed, iconColor: colors.onPrimaryFixed },
  secondary: { iconBg: colors.secondaryFixedDim, iconColor: colors.onSecondaryFixed },
  tertiary: { iconBg: colors.surfaceVariant, iconColor: colors.onSurfaceVariant },
}));

let items: AppNotification[] = [];
const listeners = new Set<() => void>();

function setItems(next: AppNotification[]) {
  items = next;
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function toAppNotification(n: ServerNotification): AppNotification {
  const at = new Date(n.createdAt);
  const day = dayKey(at);
  const today = todayKey();
  return {
    id: n.id,
    group: day === today ? 'Today' : day === shiftDay(today, -1) ? 'Yesterday' : 'Earlier',
    category: n.category,
    time: formatTime(at),
    message: n.message,
    icon: n.icon,
    ...TONE_COLORS[n.tone],
    read: n.read,
  };
}

export function hydrateNotifications(next: ServerNotification[]) {
  setItems(next.map(toAppNotification));
}

export function useNotifications() {
  return useSyncExternalStore(subscribe, () => items, () => items);
}

export function markNotificationRead(id: string) {
  setItems(items.map((n) => (n.id === id ? { ...n, read: true } : n)));
  send(api('PATCH', `/notifications/${id}/read`));
}

export function deleteNotification(id: string) {
  setItems(items.filter((n) => n.id !== id));
  send(api('DELETE', `/notifications/${id}`));
}

export function clearNotifications() {
  setItems([]);
  send(api('DELETE', '/notifications'));
}
