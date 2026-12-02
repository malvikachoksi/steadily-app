import { Router } from 'express';
import { z } from 'zod';

import { daysBetween, monthBounds, todayIn } from '../../common/utils/date.js';
import { dayKey, monthKey, parse } from '../../common/validation/index.js';
import { currentUser } from '../../middleware/auth.js';
import { DailyReviewModel } from '../daily-review/daily-review.model.js';
import { MoodModel } from '../moods/mood.model.js';
import { ExpenseModel } from '../expenses/expense.model.js';
import { JournalModel } from '../journal/journal.model.js';
import {
  dayRecord,
  daySummary,
  loadAppData,
  monthlyReport,
  reportToText,
  weeklyInsights,
} from './insights.service.js';

// Everything recorded for one day, for the day detail screen
export const daysRouter = Router();

daysRouter.get('/:date', async (req, res) => {
  const user = currentUser(req);
  const date = parse(dayKey, req.params.date);
  const [data, expenses, journal, mood, review] = await Promise.all([
    loadAppData(user, date, date),
    ExpenseModel.find({ userId: user._id, day: date }).sort({ date: -1 }),
    JournalModel.find({ userId: user._id, day: date }).sort({ date: -1 }),
    MoodModel.findOne({ userId: user._id, date }),
    DailyReviewModel.findOne({ userId: user._id, date }),
  ]);
  const day = dayRecord(date, data);
  res.json({
    date,
    summary: daySummary(day),
    activities: day.activities,
    expenses,
    journal,
    mood,
    meals: day.meals,
    review,
  });
});

export const calendarRouter = Router();

calendarRouter.get('/:month', async (req, res) => {
  const user = currentUser(req);
  const month = parse(monthKey, req.params.month);
  const { from, to } = monthBounds(month);
  const today = todayIn(user.timezone);
  const data = await loadAppData(user, from, to);
  const days = daysBetween(from, to).map((d) => ({ ...daySummary(dayRecord(d, data)), future: d > today }));
  res.json({ month, today, days });
});

export const insightsRouter = Router();

insightsRouter.get('/weekly', async (req, res) => {
  res.json(await weeklyInsights(currentUser(req)));
});

export const reportsRouter = Router();

reportsRouter.get('/monthly/:month', async (req, res) => {
  const user = currentUser(req);
  const { format } = parse(z.object({ format: z.enum(['json', 'text']).default('json') }), req.query);
  const report = await monthlyReport(user, parse(monthKey, req.params.month));
  if (format === 'text') res.type('text/plain').send(reportToText(report));
  else res.json({ ...report, shareText: reportToText(report) });
});
