// Day keys (YYYY-MM-DD) are the user's local calendar date. All key math is done
// in UTC so it never drifts with the server's own timezone.

export function todayIn(timeZone: string, at = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(at);
}

export function clockIn(timeZone: string, at = new Date()) {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(at);
}

export function isValidTimeZone(timeZone: string) {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone });
    return true;
  } catch {
    return false;
  }
}

function fromKey(key: string) {
  return new Date(`${key}T00:00:00Z`);
}

export function shiftDay(key: string, days: number) {
  const d = fromKey(key);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

// 0 = Sunday … 6 = Saturday
export function weekdayOf(key: string) {
  return fromKey(key).getUTCDay();
}

export function daysBetween(from: string, to: string) {
  const out: string[] = [];
  for (let d = from; d <= to; d = shiftDay(d, 1)) out.push(d);
  return out;
}

export function lastDays(count: number, endingAt: string) {
  return daysBetween(shiftDay(endingAt, -(count - 1)), endingAt);
}

export function startOfWeek(key: string) {
  return shiftDay(key, -((weekdayOf(key) + 6) % 7));
}

export function monthBounds(month: string) {
  const [y, m] = month.split('-').map(Number);
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return { from: `${month}-01`, to: `${month}-${String(last).padStart(2, '0')}` };
}

export function minutesOf(clock: string) {
  const [h, m] = clock.split(':').map(Number);
  return h * 60 + m;
}

const MONTHS = [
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

export function formatMonthYear(month: string) {
  const [y, m] = month.split('-').map(Number);
  return `${MONTHS[m - 1]} ${y}`;
}

export function formatClock(clock?: string) {
  if (!clock) return 'Flexible';
  const [h, m] = clock.split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
}
