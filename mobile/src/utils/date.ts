const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function formatDayLabel(date: Date) {
  return `${DAYS[date.getDay()]}, ${MONTHS[date.getMonth()]} ${date.getDate()}`;
}

const MONTHS_LONG = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export function formatLongDate(date: Date) {
  return `${DAYS[date.getDay()]}, ${MONTHS_LONG[date.getMonth()]} ${date.getDate()}`;
}

export function formatMonthYear(date: Date) {
  return `${MONTHS_LONG[date.getMonth()]} ${date.getFullYear()}`;
}

export function monthName(date: Date) {
  return MONTHS_LONG[date.getMonth()];
}

export function formatShortDate(date: Date) {
  return `${MONTHS[date.getMonth()]} ${date.getDate()}`;
}

export function startOfWeek(date: Date) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d;
}

export function addDays(date: Date, days: number) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

export function formatTime(date: Date) {
  const h = date.getHours();
  const m = String(date.getMinutes()).padStart(2, '0');
  return `${h % 12 || 12}:${m} ${h < 12 ? 'AM' : 'PM'}`;
}

export function isSameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
  );
}

export function formatRelativeDay(date: Date, withTime = false) {
  const now = new Date();
  if (isSameDay(date, now)) return withTime ? `Today, ${formatTime(date)}` : `Today, ${formatShortDate(date)}`;
  if (isSameDay(date, addDays(now, -1))) return 'Yesterday';
  return formatShortDate(date);
}

export function greetingFor(date: Date) {
  const hour = date.getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
}

export function dayKey(date: Date) {
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${m}-${d}`;
}

export function fromDayKey(key: string) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function shiftDay(key: string, days: number) {
  return dayKey(addDays(fromDayKey(key), days));
}

export function todayKey() {
  return dayKey(new Date());
}

export function clockOf(date: Date) {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

export function dateAtClock(clock?: string) {
  const d = new Date();
  if (clock) {
    const [h, m] = clock.split(':').map(Number);
    d.setHours(h, m, 0, 0);
  }
  return d;
}

export function formatClock(clock?: string) {
  return clock ? formatTime(dateAtClock(clock)) : 'Flexible';
}

// Why a timed activity can't be marked done right now, or null when it can
export function completionBlock(date: string, start?: string, end?: string, now = new Date()) {
  if (!start) return null;
  const today = todayKey();
  const clock = clockOf(now);
  if (date > today || (date === today && clock < start)) {
    return `It starts at ${formatClock(start)}. You can complete it from then.`;
  }
  if (end && (date < today || (date === today && clock > end))) {
    return `The time to complete it ended at ${formatClock(end)}.`;
  }
  return null;
}

export function formatRange(start?: string, end?: string) {
  if (!start) return 'Flexible';
  return end ? `${formatClock(start)} – ${formatClock(end)}` : formatClock(start);
}
