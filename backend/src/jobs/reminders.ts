import { clockIn, formatClock, minutesOf, todayIn } from '../common/utils/date.js';
import { ensureHistory, loadDay } from '../modules/activities/activities.service.js';
import { notify } from '../modules/notifications/notifications.service.js';
import { UserModel, type UserDoc } from '../modules/users/user.model.js';

// Past this, a missed tick (server restart, downtime) is dropped instead of sent late
const SUMMARY_WINDOW_MINUTES = 60;

export async function remindUser(user: UserDoc, now = new Date()) {
  const today = todayIn(user.timezone, now);
  const nowMinutes = minutesOf(clockIn(user.timezone, now));
  const settings = user.settings;
  if (!settings) return;
  const day = await loadDay(user, today);

  if (settings.reminders) {
    for (const a of day) {
      if (a.status !== 'pending' || !a.startTime || !a.reminder) continue;
      const until = minutesOf(a.startTime) - nowMinutes;
      if (until < 0 || until > settings.reminderLeadMinutes) continue;
      const key = a.routineId ? `${a.routineId}@${a.date}` : a.id;
      await notify(user, {
        category: 'Activity Reminder',
        message:
          until === 0
            ? `${a.title} starts now. Tap to mark it done once you're finished.`
            : `${a.title} is scheduled at ${formatClock(a.startTime)}. Tap to mark it done once you're finished.`,
        icon: a.icon,
        tone: a.tone,
        link: `/tasks/${a.id}`,
        dedupeKey: `reminder-${key}`,
        push: true,
      });
    }
  }

  const sinceSummary = nowMinutes - minutesOf(settings.dailySummaryTime);
  if (settings.dailySummary && sinceSummary >= 0 && sinceSummary < SUMMARY_WINDOW_MINUTES) {
    const done = day.filter((a) => a.status === 'completed').length;
    await notify(user, {
      category: 'Daily Review',
      message: `You completed ${done} of ${day.length} activities today. Take a minute to review your day.`,
      icon: 'insights',
      tone: 'primary',
      link: '/review',
      dedupeKey: `daily-summary-${today}`,
      push: true,
    });
  }
}

export async function runReminderTick(now = new Date()) {
  for await (const user of UserModel.find({}).cursor()) {
    try {
      await ensureHistory(user);
      await remindUser(user, now);
    } catch (err) {
      console.error(`Reminder tick failed for user ${user.id}`, err);
    }
  }
}
