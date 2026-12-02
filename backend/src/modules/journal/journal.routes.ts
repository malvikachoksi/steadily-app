import { Router } from 'express';
import { z } from 'zod';

import { notFound } from '../../common/errors/http-error.js';
import { createOnce } from '../../common/utils/create-once.js';
import { todayIn } from '../../common/utils/date.js';
import { clientId, dayKey, isoDate, objectId, parse, photos, text } from '../../common/validation/index.js';
import { currentUser } from '../../middleware/auth.js';
import { JournalModel } from './journal.model.js';

const fields = z.object({
  date: isoDate,
  title: text(200),
  happened: text(5000),
  best: text(2000),
  learned: text(2000),
  better: text(2000),
  grateful: text(2000),
  notes: text(5000),
  photos,
  draft: z.boolean(),
});

export const createSchema = fields.partial().extend({ clientId });
export const patchSchema = fields.partial();

export const listQuery = z.object({
  from: dayKey.optional(),
  to: dayKey.optional(),
  draft: z.enum(['true', 'false']).optional(),
  q: z.string().trim().max(100).optional(),
  limit: z.coerce.number().int().min(1).max(500).default(100),
});

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const journalRouter = Router();

journalRouter.get('/', async (req, res) => {
  const user = currentUser(req);
  const q = parse(listQuery, req.query);
  const filter: Record<string, unknown> = { userId: user._id };
  if (q.from || q.to) filter.day = { ...(q.from && { $gte: q.from }), ...(q.to && { $lte: q.to }) };
  if (q.draft) filter.draft = q.draft === 'true';
  if (q.q) {
    const re = new RegExp(escapeRegex(q.q), 'i');
    filter.$or = ['title', 'happened', 'best', 'learned', 'better', 'grateful', 'notes'].map((f) => ({ [f]: re }));
  }
  res.json(await JournalModel.find(filter).sort({ date: -1 }).limit(q.limit));
});

journalRouter.post('/', async (req, res) => {
  const user = currentUser(req);
  const input = parse(createSchema, req.body);
  const date = input.date ?? new Date();
  const { doc, created } = await createOnce(JournalModel, user._id, {
    ...input,
    date,
    day: todayIn(user.timezone, date),
  });
  res.status(created ? 201 : 200).json(doc);
});

journalRouter.get('/:id', async (req, res) => {
  const user = currentUser(req);
  const doc = await JournalModel.findOne({ _id: parse(objectId, req.params.id), userId: user._id });
  if (!doc) throw notFound('Journal entry');
  res.json(doc);
});

journalRouter.patch('/:id', async (req, res) => {
  const user = currentUser(req);
  const doc = await JournalModel.findOne({ _id: parse(objectId, req.params.id), userId: user._id });
  if (!doc) throw notFound('Journal entry');
  const input = parse(patchSchema, req.body);
  doc.set(input);
  if (input.date) doc.day = todayIn(user.timezone, input.date);
  await doc.save();
  res.json(doc);
});

journalRouter.delete('/:id', async (req, res) => {
  const user = currentUser(req);
  const result = await JournalModel.deleteOne({ _id: parse(objectId, req.params.id), userId: user._id });
  if (!result.deletedCount) throw notFound('Journal entry');
  res.status(204).end();
});
