import { Router } from 'express';
import { z } from 'zod';

import { moodByKey, moodKeys, moodOptions } from '../../common/constants.js';
import { notFound } from '../../common/errors/http-error.js';
import { shiftDay, todayIn } from '../../common/utils/date.js';
import { dayKey, parse, photos, text } from '../../common/validation/index.js';
import { currentUser } from '../../middleware/auth.js';
import { MoodModel } from './mood.model.js';

export const saveSchema = z.object({
  mood: z.enum(moodKeys),
  emotions: z.array(text(30).min(1)).max(10).default([]),
  description: text(2000).default(''),
  photos: photos.default([]),
});

export const rangeQuery = z.object({ from: dayKey.optional(), to: dayKey.optional() });

export const moodsRouter = Router();

moodsRouter.get('/', async (req, res) => {
  const user = currentUser(req);
  const q = parse(rangeQuery, req.query);
  const filter: Record<string, unknown> = { userId: user._id };
  if (q.from || q.to) filter.date = { ...(q.from && { $gte: q.from }), ...(q.to && { $lte: q.to }) };
  res.json(await MoodModel.find(filter).sort({ date: -1 }).limit(1000));
});

// Defaults to the last 30 days, with counts and an average the history screen can chart
moodsRouter.get('/history', async (req, res) => {
  const user = currentUser(req);
  const q = parse(rangeQuery, req.query);
  const to = q.to ?? todayIn(user.timezone);
  const from = q.from ?? shiftDay(to, -29);
  const moods = await MoodModel.find({ userId: user._id, date: { $gte: from, $lte: to } }).sort({ date: -1 });
  const counts = moodOptions.map((m) => ({ ...m, count: moods.filter((d) => d.mood === m.key).length }));
  const emotions = new Map<string, number>();
  moods.flatMap((m) => m.emotions).forEach((e) => emotions.set(e, (emotions.get(e) ?? 0) + 1));
  res.json({
    from,
    to,
    moods,
    counts,
    averageScore: moods.length ? moods.reduce((s, m) => s + moodByKey[m.mood].score, 0) / moods.length : null,
    topEmotions: [...emotions.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([emotion, count]) => ({ emotion, count })),
  });
});

moodsRouter.get('/:date', async (req, res) => {
  const user = currentUser(req);
  const doc = await MoodModel.findOne({ userId: user._id, date: parse(dayKey, req.params.date) });
  if (!doc) throw notFound('Mood');
  res.json(doc);
});

// Saving replaces that date's record
moodsRouter.put('/:date', async (req, res) => {
  const user = currentUser(req);
  const date = parse(dayKey, req.params.date);
  const doc = await MoodModel.findOneAndUpdate(
    { userId: user._id, date },
    { ...parse(saveSchema, req.body), userId: user._id, date },
    { upsert: true, returnDocument: 'after', runValidators: true },
  );
  res.json(doc);
});

moodsRouter.delete('/:date', async (req, res) => {
  const user = currentUser(req);
  const result = await MoodModel.deleteOne({ userId: user._id, date: parse(dayKey, req.params.date) });
  if (!result.deletedCount) throw notFound('Mood');
  res.status(204).end();
});
