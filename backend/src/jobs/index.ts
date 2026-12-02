import { runReminderTick } from './reminders.js';

const TICK_MS = 60_000;

export function startJobs() {
  let running = false;
  const tick = async () => {
    // Skip a tick rather than overlap when a previous one is still going
    if (running) return;
    running = true;
    try {
      await runReminderTick();
    } finally {
      running = false;
    }
  };
  const timer = setInterval(tick, TICK_MS);
  void tick();
  return () => clearInterval(timer);
}
