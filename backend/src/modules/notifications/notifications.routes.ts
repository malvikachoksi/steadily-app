import { Router } from 'express';
import { z } from 'zod';

import { notFound } from '../../common/errors/http-error.js';
import { objectId, parse } from '../../common/validation/index.js';
import { currentUser } from '../../middleware/auth.js';
import { NotificationModel } from './notification.model.js';

export const listQuery = z.object({
  unread: z.enum(['true', 'false']).optional(),
  limit: z.coerce.number().int().min(1).max(200).default(50),
  before: z.iso.datetime().optional(),
});

export const notificationsRouter = Router();

notificationsRouter.get('/', async (req, res) => {
  const user = currentUser(req);
  const q = parse(listQuery, req.query);
  const filter: Record<string, unknown> = { userId: user._id };
  if (q.unread === 'true') filter.read = false;
  if (q.before) filter.createdAt = { $lt: new Date(q.before) };
  const [items, unread] = await Promise.all([
    NotificationModel.find(filter).sort({ createdAt: -1 }).limit(q.limit),
    NotificationModel.countDocuments({ userId: user._id, read: false }),
  ]);
  res.json({ items, unread });
});

notificationsRouter.post('/read-all', async (req, res) => {
  const user = currentUser(req);
  await NotificationModel.updateMany({ userId: user._id, read: false }, { read: true });
  res.status(204).end();
});

notificationsRouter.patch('/:id/read', async (req, res) => {
  const user = currentUser(req);
  const doc = await NotificationModel.findOneAndUpdate(
    { _id: parse(objectId, req.params.id), userId: user._id },
    { read: true },
    { returnDocument: 'after' },
  );
  if (!doc) throw notFound('Notification');
  res.json(doc);
});

notificationsRouter.delete('/:id', async (req, res) => {
  const user = currentUser(req);
  const result = await NotificationModel.deleteOne({ _id: parse(objectId, req.params.id), userId: user._id });
  if (!result.deletedCount) throw notFound('Notification');
  res.status(204).end();
});

notificationsRouter.delete('/', async (req, res) => {
  const user = currentUser(req);
  await NotificationModel.deleteMany({ userId: user._id });
  res.status(204).end();
});
