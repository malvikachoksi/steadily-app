import { Router } from 'express';
import { z } from 'zod';

import { mealRatings, mealTypes } from '../../common/constants.js';
import { notFound } from '../../common/errors/http-error.js';
import { createOnce } from '../../common/utils/create-once.js';
import { todayIn } from '../../common/utils/date.js';
import { clientId, dayKey, icon, objectId, parse, text } from '../../common/validation/index.js';
import { currentUser } from '../../middleware/auth.js';
import { MealModel } from './meal.model.js';

const fields = z.object({
  title: text(120).min(1),
  meal: z.enum(mealTypes),
  time: text(20),
  icon,
  rating: z.enum(mealRatings),
  date: dayKey,
});

export const createSchema = fields.partial().extend({ title: fields.shape.title, meal: fields.shape.meal, clientId });
export const patchSchema = fields.partial();

export const listQuery = z.object({
  date: dayKey.optional(),
  from: dayKey.optional(),
  to: dayKey.optional(),
});

export const mealsRouter = Router();

mealsRouter.get('/', async (req, res) => {
  const user = currentUser(req);
  const q = parse(listQuery, req.query);
  const filter: Record<string, unknown> = { userId: user._id };
  if (q.date) filter.date = q.date;
  else if (q.from || q.to) filter.date = { ...(q.from && { $gte: q.from }), ...(q.to && { $lte: q.to }) };
  res.json(await MealModel.find(filter).sort({ date: -1, createdAt: 1 }).limit(500));
});

mealsRouter.post('/', async (req, res) => {
  const user = currentUser(req);
  const input = parse(createSchema, req.body);
  const { doc, created } = await createOnce(MealModel, user._id, {
    ...input,
    date: input.date ?? todayIn(user.timezone),
  });
  res.status(created ? 201 : 200).json(doc);
});

mealsRouter.get('/:id', async (req, res) => {
  const user = currentUser(req);
  const doc = await MealModel.findOne({ _id: parse(objectId, req.params.id), userId: user._id });
  if (!doc) throw notFound('Meal');
  res.json(doc);
});

mealsRouter.patch('/:id', async (req, res) => {
  const user = currentUser(req);
  const doc = await MealModel.findOneAndUpdate(
    { _id: parse(objectId, req.params.id), userId: user._id },
    parse(patchSchema, req.body),
    { returnDocument: 'after', runValidators: true },
  );
  if (!doc) throw notFound('Meal');
  res.json(doc);
});

mealsRouter.delete('/:id', async (req, res) => {
  const user = currentUser(req);
  const result = await MealModel.deleteOne({ _id: parse(objectId, req.params.id), userId: user._id });
  if (!result.deletedCount) throw notFound('Meal');
  res.status(204).end();
});
