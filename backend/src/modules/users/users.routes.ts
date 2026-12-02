import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { rm } from 'node:fs/promises';
import path from 'node:path';
import { z } from 'zod';

import { HttpError } from '../../common/errors/http-error.js';
import { parse } from '../../common/validation/index.js';
import { env } from '../../config/env.js';
import { currentUser } from '../../middleware/auth.js';
import { ActivityModel } from '../activities/activity.model.js';
import { AiMessageModel } from '../ai-assistant/ai-message.model.js';
import { DailyReviewModel } from '../daily-review/daily-review.model.js';
import { ExpenseModel } from '../expenses/expense.model.js';
import { JournalModel } from '../journal/journal.model.js';
import { MealModel } from '../meals/meal.model.js';
import { MoodModel } from '../moods/mood.model.js';
import { NotificationModel } from '../notifications/notification.model.js';
import { RoutineModel } from '../routines/routine.model.js';
import { UserModel } from './user.model.js';
import { profilePatchSchema, pushTokenSchema, settingsPatchSchema } from './users.validation.js';

export const deleteAccountSchema = z.object({ password: z.string().min(1).max(128) });

export const usersRouter = Router();

usersRouter.get('/me', (req, res) => {
  res.json(currentUser(req));
});

usersRouter.patch('/me', async (req, res) => {
  const user = currentUser(req);
  user.set(parse(profilePatchSchema, req.body));
  await user.save();
  res.json(user);
});

usersRouter.post('/me/push-tokens', async (req, res) => {
  const user = currentUser(req);
  const { token } = parse(pushTokenSchema, req.body);
  await UserModel.updateOne({ _id: user._id }, { $addToSet: { pushTokens: token } });
  res.status(204).end();
});

usersRouter.delete('/me/push-tokens', async (req, res) => {
  const user = currentUser(req);
  const { token } = parse(pushTokenSchema, req.body);
  await UserModel.updateOne({ _id: user._id }, { $pull: { pushTokens: token } });
  res.status(204).end();
});

// Permanently removes the account and every record and upload it owns
usersRouter.delete('/me', async (req, res) => {
  const user = currentUser(req);
  const { password } = parse(deleteAccountSchema, req.body);
  if (!(await bcrypt.compare(password, user.passwordHash))) throw new HttpError(400, 'Password is wrong');
  const userId = user._id;
  await Promise.all([
    ActivityModel.deleteMany({ userId }),
    AiMessageModel.deleteMany({ userId }),
    DailyReviewModel.deleteMany({ userId }),
    ExpenseModel.deleteMany({ userId }),
    JournalModel.deleteMany({ userId }),
    MealModel.deleteMany({ userId }),
    MoodModel.deleteMany({ userId }),
    NotificationModel.deleteMany({ userId }),
    RoutineModel.deleteMany({ userId }),
  ]);
  await rm(path.resolve(env.uploadDir, String(userId)), { recursive: true, force: true });
  await UserModel.deleteOne({ _id: userId });
  res.status(204).end();
});

export const settingsRouter = Router();

settingsRouter.get('/', (req, res) => {
  res.json(currentUser(req).settings);
});

settingsRouter.patch('/', async (req, res) => {
  const user = currentUser(req);
  const patch = parse(settingsPatchSchema, req.body);
  for (const [key, value] of Object.entries(patch)) user.set(`settings.${key}`, value);
  await user.save();
  res.json(user.settings);
});
