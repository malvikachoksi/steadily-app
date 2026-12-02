import { Router } from 'express';
import { z } from 'zod';

import { activityStatuses, missedReasonKeys, missedReasonLabel, tones } from '../../common/constants.js';
import { notFound } from '../../common/errors/http-error.js';
import { createOnce } from '../../common/utils/create-once.js';
import { unsetNulls } from '../../common/utils/unset-nulls.js';
import { clientId, clock, dayKey, icon, isoDate, parse, photos, text } from '../../common/validation/index.js';
import { currentUser } from '../../middleware/auth.js';
import { notify } from '../notifications/notifications.service.js';
import { ActivityModel } from './activity.model.js';
import { findActivity, loadDay, materialize, statusChange } from './activities.service.js';

const fields = {
  title: text(120).min(1),
  description: text(500),
  category: text(40).min(1),
  startTime: clock.nullable(),
  endTime: clock.nullable(),
  icon,
  tone: z.enum(tones),
  reminder: z.boolean(),
  notesEnabled: z.boolean(),
  photosEnabled: z.boolean(),
};

export const createSchema = z.object({
  ...z.object(fields).partial().shape,
  title: fields.title,
  date: dayKey,
  clientId,
});

export const patchSchema = z
  .object({
    ...fields,
    date: dayKey,
    status: z.enum(activityStatuses),
    completedAt: isoDate.nullable(),
    notes: text(2000),
    photos,
    location: text(200),
    missedReason: z.enum(missedReasonKeys),
    missedDetails: text(500),
  })
  .partial();

export const completeSchema = z
  .object({ completedAt: isoDate, notes: text(2000), photos, location: text(200) })
  .partial();

export const missSchema = z.object({ reason: z.enum(missedReasonKeys), details: text(500).optional() });

export const rescheduleSchema = z.object({ date: dayKey, startTime: clock });

export const historyQuery = z.object({
  from: dayKey.optional(),
  to: dayKey.optional(),
  status: z.enum(activityStatuses).optional(),
  limit: z.coerce.number().int().min(1).max(500).default(100),
});

export const photoSchema = z.object({ url: z.string().min(1).max(2048) });

export const dailyActivitiesRouter = Router();

dailyActivitiesRouter.get('/:date', async (req, res) => {
  const user = currentUser(req);
  res.json(await loadDay(user, parse(dayKey, req.params.date)));
});

export const activitiesRouter = Router();

activitiesRouter.get('/', async (req, res) => {
  const user = currentUser(req);
  const q = parse(historyQuery, req.query);
  const filter: Record<string, unknown> = { userId: user._id, removed: { $ne: true } };
  if (q.from || q.to) filter.date = { ...(q.from && { $gte: q.from }), ...(q.to && { $lte: q.to }) };
  if (q.status) filter.status = q.status;
  res.json(await ActivityModel.find(filter).sort({ date: -1, startTime: 1 }).limit(q.limit));
});

activitiesRouter.post('/', async (req, res) => {
  const user = currentUser(req);
  const input = parse(createSchema, req.body);
  const { doc, created } = await createOnce(ActivityModel, user._id, unsetNulls(input));
  res.status(created ? 201 : 200).json(doc);
});

activitiesRouter.get('/:id', async (req, res) => {
  const user = currentUser(req);
  res.json(await findActivity(user, req.params.id));
});

activitiesRouter.patch('/:id', async (req, res) => {
  const user = currentUser(req);
  const { status, completedAt, date, ...rest } = parse(patchSchema, req.body);
  const doc = await materialize(user, req.params.id);
  // A routine instance belongs to its date; moving it is a reschedule
  if (date && !doc.routineId) doc.date = date;
  if (status) doc.set(statusChange(status, completedAt ?? undefined));
  else if (completedAt !== undefined && doc.status === 'completed') doc.set({ completedAt: completedAt ?? new Date() });
  doc.set(unsetNulls(rest));
  await doc.save();
  res.json(doc);
});

activitiesRouter.post('/:id/toggle-complete', async (req, res) => {
  const user = currentUser(req);
  const doc = await materialize(user, req.params.id);
  doc.set(statusChange(doc.status === 'completed' ? 'pending' : 'completed'));
  await doc.save();
  res.json(doc);
});

activitiesRouter.post('/:id/complete', async (req, res) => {
  const user = currentUser(req);
  const { completedAt, ...details } = parse(completeSchema, req.body ?? {});
  const doc = await materialize(user, req.params.id);
  doc.set({ ...statusChange('completed', completedAt), ...details });
  await doc.save();
  res.json(doc);
});

activitiesRouter.post('/:id/miss', async (req, res) => {
  const user = currentUser(req);
  const { reason, details } = parse(missSchema, req.body);
  const doc = await materialize(user, req.params.id);
  doc.set({ ...statusChange('missed'), missedReason: reason, missedDetails: details });
  await doc.save();
  await notify(user, {
    category: 'Missed Activity',
    message: `You marked "${doc.title}" as missed (${missedReasonLabel(reason).toLowerCase()}). It was saved to your daily record.`,
    icon: 'event-busy',
    tone: 'tertiary',
    link: `/day/${doc.date}`,
  });
  res.json(doc);
});

activitiesRouter.post('/:id/skip', async (req, res) => {
  const user = currentUser(req);
  const doc = await materialize(user, req.params.id);
  doc.set(statusChange('skipped'));
  await doc.save();
  res.json(doc);
});

activitiesRouter.post('/:id/reschedule', async (req, res) => {
  const user = currentUser(req);
  const { date, startTime } = parse(rescheduleSchema, req.body);
  const original = await materialize(user, req.params.id);
  original.set({ ...statusChange('rescheduled'), rescheduledTo: `${date}T${startTime}` });
  await original.save();
  const moved = await ActivityModel.create({
    userId: user._id,
    date,
    startTime,
    title: original.title,
    description: original.description,
    category: original.category,
    icon: original.icon,
    tone: original.tone,
    reminder: original.reminder,
    notesEnabled: original.notesEnabled,
    photosEnabled: original.photosEnabled,
  });
  res.status(201).json({ original, moved });
});

activitiesRouter.post('/:id/photos', async (req, res) => {
  const user = currentUser(req);
  const { url } = parse(photoSchema, req.body);
  const doc = await materialize(user, req.params.id);
  if (!doc.photos.includes(url)) doc.photos.push(url);
  parse(photos, doc.photos);
  await doc.save();
  res.json(doc);
});

activitiesRouter.delete('/:id/photos', async (req, res) => {
  const user = currentUser(req);
  const { url } = parse(photoSchema, req.body);
  const doc = await materialize(user, req.params.id);
  doc.photos = doc.photos.filter((p) => p !== url);
  await doc.save();
  res.json(doc);
});

// A routine instance is hidden for that date only; the routine keeps generating other days
activitiesRouter.delete('/:id', async (req, res) => {
  const user = currentUser(req);
  const doc = await materialize(user, req.params.id);
  if (doc.routineId) {
    doc.removed = true;
    await doc.save();
  } else {
    const result = await ActivityModel.deleteOne({ _id: doc._id, userId: user._id });
    if (!result.deletedCount) throw notFound('Activity');
  }
  res.status(204).end();
});
