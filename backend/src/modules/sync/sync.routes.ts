import { Router } from 'express';
import { z } from 'zod';

import { shiftDay, todayIn } from '../../common/utils/date.js';
import { parse } from '../../common/validation/index.js';
import { currentUser } from '../../middleware/auth.js';
import { ActivityModel } from '../activities/activity.model.js';
import { DailyReviewModel } from '../daily-review/daily-review.model.js';
import { ExpenseModel } from '../expenses/expense.model.js';
import { JournalModel } from '../journal/journal.model.js';
import { MealModel } from '../meals/meal.model.js';
import { MoodModel } from '../moods/mood.model.js';
import { NotificationModel } from '../notifications/notification.model.js';
import { RoutineModel } from '../routines/routine.model.js';

export const syncQuery = z.object({ days: z.coerce.number().int().min(1).max(730).default(180) });

// One call loads everything the app screens read, so screens work from the local cache instead of fetching per page
export const syncRouter = Router();

syncRouter.get('/', async (req, res) => {
  const user = currentUser(req);
  const { days } = parse(syncQuery, req.query);
  const today = todayIn(user.timezone);
  const from = shiftDay(today, -(days - 1));
  const userId = user._id;
  const [routines, activities, expenses, moods, journal, meals, reviews, notifications, unread] = await Promise.all([
    RoutineModel.find({ userId }).sort({ position: 1, createdAt: 1 }),
    ActivityModel.find({ userId, date: { $gte: from } }).sort({ date: 1, startTime: 1 }),
    ExpenseModel.find({ userId, day: { $gte: from } }).sort({ date: -1 }),
    MoodModel.find({ userId, date: { $gte: from } }).sort({ date: -1 }),
    JournalModel.find({ userId, day: { $gte: from } }).sort({ date: -1 }),
    MealModel.find({ userId, date: { $gte: from } }).sort({ date: -1, createdAt: 1 }),
    DailyReviewModel.find({ userId, date: { $gte: from } }).sort({ date: -1 }),
    NotificationModel.find({ userId }).sort({ createdAt: -1 }).limit(100),
    NotificationModel.countDocuments({ userId, read: false }),
  ]);
  res.json({
    today,
    from,
    user,
    routines,
    activities,
    expenses,
    moods,
    journal,
    meals,
    reviews,
    notifications: { items: notifications, unread },
  });
});
