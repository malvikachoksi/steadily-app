import { colors, themed } from '@/theme';
import type { ActivityStatus } from '@/types/routine';
import type { IconName, TaskTone } from '@/types/task';

export const missedReasons: { key: string; label: string; icon: IconName }[] = [
  { key: 'forgot', label: 'Forgot about it', icon: 'history-edu' },
  { key: 'busy', label: 'Busy with work', icon: 'schedule' },
  { key: 'unwell', label: 'Not feeling well', icon: 'sick' },
  { key: 'time', label: 'Time management issue', icon: 'hourglass-bottom' },
  { key: 'unexpected', label: 'Unexpected work', icon: 'bolt' },
  { key: 'uninterested', label: 'Not interested today', icon: 'sentiment-dissatisfied' },
  { key: 'other', label: 'Other reason', icon: 'add' },
];

export function missedReasonLabel(key?: string) {
  return missedReasons.find((r) => r.key === key)?.label ?? 'No reason given';
}

export const activityCategories = ['Health', 'Meals', 'Home', 'Family', 'Work', 'Personal'];

export const statusStyle: Record<ActivityStatus, { label: string; icon: IconName; fg: string; bg: string }> = themed(() => ({
  pending: { label: 'Pending', icon: 'schedule', fg: colors.onSurfaceVariant, bg: colors.surfaceContainerHigh },
  completed: { label: 'Completed', icon: 'check', fg: colors.primary, bg: colors.primaryFixed },
  missed: { label: 'Missed', icon: 'close', fg: colors.error, bg: colors.errorContainer },
  skipped: { label: 'Skipped', icon: 'skip-next', fg: colors.tertiary, bg: colors.tertiaryFixed },
  rescheduled: { label: 'Rescheduled', icon: 'update', fg: colors.secondary, bg: colors.secondaryFixed },
}));

export const activityIcons: IconName[] = [
  'wb-sunny',
  'free-breakfast',
  'lunch-dining',
  'dinner-dining',
  'local-cafe',
  'water-drop',
  'directions-walk',
  'fitness-center',
  'self-improvement',
  'kitchen',
  'family-restroom',
  'edit-note',
  'shopping-bag',
  'medical-services',
  'groups',
  'menu-book',
  'work',
  'event',
];

export const activityTones: TaskTone[] = ['primary', 'secondary', 'tertiary'];
