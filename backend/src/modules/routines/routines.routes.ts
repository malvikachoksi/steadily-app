import { Router } from 'express';
import { z } from 'zod';

import { tones } from '../../common/constants.js';
import { HttpError, notFound } from '../../common/errors/http-error.js';
import { createOnce } from '../../common/utils/create-once.js';
import { unsetNulls } from '../../common/utils/unset-nulls.js';
import { clientId, clock, icon, objectId, parse, text } from '../../common/validation/index.js';
import { currentUser } from '../../middleware/auth.js';
import { RoutineModel } from './routine.model.js';

const weekday = z.number().int().min(0).max(6);

const fields = {
  title: text(120).min(1),
  description: text(500),
  category: text(40).min(1),
  startTime: clock.nullable(),
  endTime: clock.nullable(),
  days: z
    .array(weekday)
    .min(1)
    .transform((d) => [...new Set(d)].sort()),
  reminder: z.boolean(),
  icon,
  tone: z.enum(tones),
  notesEnabled: z.boolean(),
  photosEnabled: z.boolean(),
  paused: z.boolean(),
};

export const createSchema = z.object({ ...z.object(fields).partial().shape, title: fields.title, clientId });
export const patchSchema = z.object(fields).partial();
export const moveSchema = z.object({ delta: z.union([z.literal(-1), z.literal(1)]) });
export const orderSchema = z.object({ ids: z.array(objectId).min(1) });
export const copyDaySchema = z.object({ fromDay: weekday, toDay: weekday });

export const routinesRouter = Router();

routinesRouter.get('/', async (req, res) => {
  const user = currentUser(req);
  res.json(await RoutineModel.find({ userId: user._id }).sort({ position: 1, createdAt: 1 }));
});

routinesRouter.post('/', async (req, res) => {
  const user = currentUser(req);
  const input = parse(createSchema, req.body);
  const last = await RoutineModel.findOne({ userId: user._id }).sort({ position: -1 });
  const { doc, created } = await createOnce(RoutineModel, user._id, {
    ...unsetNulls(input),
    position: (last?.position ?? -1) + 1,
  });
  res.status(created ? 201 : 200).json(doc);
});

routinesRouter.put('/order', async (req, res) => {
  const user = currentUser(req);
  const { ids } = parse(orderSchema, req.body);
  const owned = await RoutineModel.countDocuments({ userId: user._id, _id: { $in: ids } });
  if (owned !== ids.length || new Set(ids).size !== ids.length) throw new HttpError(400, 'Unknown or repeated routine ids');
  await RoutineModel.bulkWrite(
    ids.map((id, position) => ({ updateOne: { filter: { _id: id, userId: user._id }, update: { position } } })),
  );
  res.json(await RoutineModel.find({ userId: user._id }).sort({ position: 1, createdAt: 1 }));
});

routinesRouter.post('/copy-day', async (req, res) => {
  const user = currentUser(req);
  const { fromDay, toDay } = parse(copyDaySchema, req.body);
  if (fromDay !== toDay) {
    await RoutineModel.updateMany({ userId: user._id, days: fromDay }, { $addToSet: { days: toDay } });
    await RoutineModel.updateMany({ userId: user._id, days: { $ne: fromDay } }, { $pull: { days: toDay } });
  }
  res.json(await RoutineModel.find({ userId: user._id }).sort({ position: 1, createdAt: 1 }));
});

routinesRouter.get('/:id', async (req, res) => {
  const user = currentUser(req);
  const doc = await RoutineModel.findOne({ _id: parse(objectId, req.params.id), userId: user._id });
  if (!doc) throw notFound('Routine');
  res.json(doc);
});

routinesRouter.patch('/:id', async (req, res) => {
  const user = currentUser(req);
  const doc = await RoutineModel.findOne({ _id: parse(objectId, req.params.id), userId: user._id });
  if (!doc) throw notFound('Routine');
  doc.set(unsetNulls(parse(patchSchema, req.body)));
  await doc.save();
  res.json(doc);
});

routinesRouter.post('/:id/move', async (req, res) => {
  const user = currentUser(req);
  const { delta } = parse(moveSchema, req.body);
  const routines = await RoutineModel.find({ userId: user._id }).sort({ position: 1, createdAt: 1 });
  const from = routines.findIndex((r) => r.id === req.params.id);
  if (from < 0) throw notFound('Routine');
  const to = from + delta;
  if (to >= 0 && to < routines.length) {
    [routines[from], routines[to]] = [routines[to], routines[from]];
    await RoutineModel.bulkWrite(
      routines.map((r, position) => ({ updateOne: { filter: { _id: r._id }, update: { position } } })),
    );
  }
  res.json(await RoutineModel.find({ userId: user._id }).sort({ position: 1, createdAt: 1 }));
});

// Saved daily records keep their own copy, so deleting the template leaves history intact
routinesRouter.delete('/:id', async (req, res) => {
  const user = currentUser(req);
  const result = await RoutineModel.deleteOne({ _id: parse(objectId, req.params.id), userId: user._id });
  if (!result.deletedCount) throw notFound('Routine');
  res.status(204).end();
});
