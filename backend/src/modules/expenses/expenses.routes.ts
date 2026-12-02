import { Router } from 'express';
import { z } from 'zod';

import { expenseCategoryKeys, paymentMethods } from '../../common/constants.js';
import { notFound } from '../../common/errors/http-error.js';
import { createOnce } from '../../common/utils/create-once.js';
import { todayIn } from '../../common/utils/date.js';
import { unsetNulls } from '../../common/utils/unset-nulls.js';
import { clientId, dayKey, icon, isoDate, objectId, parse, text } from '../../common/validation/index.js';
import { currentUser } from '../../middleware/auth.js';
import { materialize } from '../activities/activities.service.js';
import { notify } from '../notifications/notifications.service.js';
import type { UserDoc } from '../users/user.model.js';
import { ExpenseModel } from './expense.model.js';
import { categoryIcon, checkBudget, expenseReport, money } from './expenses.service.js';

const fields = {
  title: text(120).min(1),
  amount: z.number().positive().max(1e9),
  currency: z.string().length(3).toUpperCase(),
  category: z.enum(expenseCategoryKeys),
  icon,
  date: isoDate,
  paymentMethod: z.enum(paymentMethods),
  notes: text(1000).nullable(),
  receipt: z.string().max(2048).nullable(),
  activityId: z.string().max(60).nullable(),
};

export const createSchema = z.object({
  ...z.object(fields).partial().shape,
  title: fields.title,
  amount: fields.amount,
  category: fields.category,
  clientId,
});

export const patchSchema = z.object(fields).partial();

export const listQuery = z.object({
  from: dayKey.optional(),
  to: dayKey.optional(),
  category: z.enum(expenseCategoryKeys).optional(),
  activityId: z.string().max(60).optional(),
  limit: z.coerce.number().int().min(1).max(1000).default(200),
});

export const reportQuery = z.object({
  period: z.enum(['day', 'week', 'month']).default('week'),
  date: dayKey.optional(),
});

// Linking to a generated routine instance saves it first so the link survives
async function linkableActivityId(user: UserDoc, activityId: string | null | undefined) {
  if (!activityId) return activityId === null ? undefined : activityId;
  return (await materialize(user, activityId)).id as string;
}

export const expensesRouter = Router();

expensesRouter.get('/', async (req, res) => {
  const user = currentUser(req);
  const q = parse(listQuery, req.query);
  const filter: Record<string, unknown> = { userId: user._id };
  if (q.from || q.to) filter.day = { ...(q.from && { $gte: q.from }), ...(q.to && { $lte: q.to }) };
  if (q.category) filter.category = q.category;
  if (q.activityId) filter.activityId = q.activityId;
  res.json(await ExpenseModel.find(filter).sort({ date: -1 }).limit(q.limit));
});

expensesRouter.get('/reports', async (req, res) => {
  const user = currentUser(req);
  const q = parse(reportQuery, req.query);
  res.json(await expenseReport(user, q.period, q.date));
});

expensesRouter.post('/', async (req, res) => {
  const user = currentUser(req);
  const input = parse(createSchema, req.body);
  const date = input.date ?? new Date();
  const { doc, created } = await createOnce(ExpenseModel, user._id, {
    ...unsetNulls(input),
    date,
    day: todayIn(user.timezone, date),
    currency: input.currency ?? user.currency,
    icon: input.icon ?? categoryIcon(input.category),
    activityId: await linkableActivityId(user, input.activityId),
  });
  if (created) {
    await notify(user, {
      category: 'Expense Logged',
      message: `${doc.title} – ${money(doc.amount, doc.currency)} added.`,
      icon: 'shopping-basket',
      tone: 'secondary',
      link: `/expenses/create?id=${doc.id}`,
    });
    await checkBudget(user, doc.day);
  }
  res.status(created ? 201 : 200).json(doc);
});

expensesRouter.get('/:id', async (req, res) => {
  const user = currentUser(req);
  const doc = await ExpenseModel.findOne({ _id: parse(objectId, req.params.id), userId: user._id });
  if (!doc) throw notFound('Expense');
  res.json(doc);
});

expensesRouter.patch('/:id', async (req, res) => {
  const user = currentUser(req);
  const doc = await ExpenseModel.findOne({ _id: parse(objectId, req.params.id), userId: user._id });
  if (!doc) throw notFound('Expense');
  const input = parse(patchSchema, req.body);
  doc.set(unsetNulls(input));
  if (input.date) doc.day = todayIn(user.timezone, input.date);
  if (input.activityId !== undefined) doc.activityId = await linkableActivityId(user, input.activityId);
  await doc.save();
  await checkBudget(user, doc.day);
  res.json(doc);
});

expensesRouter.delete('/:id', async (req, res) => {
  const user = currentUser(req);
  const result = await ExpenseModel.deleteOne({ _id: parse(objectId, req.params.id), userId: user._id });
  if (!result.deletedCount) throw notFound('Expense');
  res.status(204).end();
});
