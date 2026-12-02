import { Router } from 'express';
import { z } from 'zod';

import { dayKey, parse, text } from '../../common/validation/index.js';
import { currentUser } from '../../middleware/auth.js';
import { dailySummary } from '../ai-assistant/assistant.js';
import { dayRecord, daySummary, loadAppData } from '../insights/insights.service.js';
import { DailyReviewModel } from './daily-review.model.js';

export const saveSchema = z
  .object({ wentWell: text(2000), improve: text(2000), aiSummary: text(5000).nullable() })
  .partial();

export const dailyReviewRouter = Router();

dailyReviewRouter.get('/:date', async (req, res) => {
  const user = currentUser(req);
  const date = parse(dayKey, req.params.date);
  const [data, review] = await Promise.all([
    loadAppData(user, date, date),
    DailyReviewModel.findOne({ userId: user._id, date }),
  ]);
  const day = dayRecord(date, data);
  res.json({
    date,
    review: review ?? { date, wentWell: '', improve: '' },
    summary: daySummary(day),
    completed: day.completed,
    missed: day.missed,
    pending: day.pending,
    additional: day.additional,
    mood: day.mood ?? null,
  });
});

dailyReviewRouter.put('/:date', async (req, res) => {
  const user = currentUser(req);
  const date = parse(dayKey, req.params.date);
  const { aiSummary, ...reflection } = parse(saveSchema, req.body);
  const update: Record<string, object> = {
    $set: { ...reflection, ...(aiSummary && { aiSummary, aiSummaryAt: new Date() }) },
    $setOnInsert: { userId: user._id, date },
  };
  if (aiSummary === null) update.$unset = { aiSummary: 1, aiSummaryAt: 1 };
  const doc = await DailyReviewModel.findOneAndUpdate(
    { userId: user._id, date },
    update,
    { upsert: true, returnDocument: 'after' },
  );
  res.json(doc);
});

dailyReviewRouter.post('/:date/ai-summary', async (req, res) => {
  const user = currentUser(req);
  const date = parse(dayKey, req.params.date);
  const aiSummary = dailySummary(date, await loadAppData(user, date, date));
  const doc = await DailyReviewModel.findOneAndUpdate(
    { userId: user._id, date },
    { $set: { aiSummary, aiSummaryAt: new Date() }, $setOnInsert: { userId: user._id, date } },
    { upsert: true, returnDocument: 'after' },
  );
  res.json(doc);
});
