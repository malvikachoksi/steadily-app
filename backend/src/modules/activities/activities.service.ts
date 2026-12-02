import type { AnyBulkWriteOperation, Document as MongooseDocument, Types } from 'mongoose';

import type { ActivityStatus, Tone } from '../../common/constants.js';
import { notFound } from '../../common/errors/http-error.js';
import { daysBetween, shiftDay, todayIn, weekdayOf } from '../../common/utils/date.js';
import { RoutineModel } from '../routines/routine.model.js';
import { UserModel, type UserDoc } from '../users/user.model.js';
import { ActivityModel, type Activity } from './activity.model.js';

export type RoutineJson = {
  id: string;
  title: string;
  description: string;
  category: string;
  startTime?: string;
  endTime?: string;
  days: number[];
  reminder: boolean;
  icon: string;
  tone: Tone;
  notesEnabled: boolean;
  photosEnabled: boolean;
  paused: boolean;
  position: number;
  createdAt: Date;
};

export type ActivityJson = {
  id: string;
  date: string;
  routineId?: string;
  title: string;
  description: string;
  category: string;
  startTime?: string;
  endTime?: string;
  icon: string;
  tone: Tone;
  reminder: boolean;
  notesEnabled: boolean;
  photosEnabled: boolean;
  status: ActivityStatus;
  completedAt?: Date;
  notes?: string;
  photos: string[];
  location?: string;
  missedReason?: string;
  missedDetails?: string;
  rescheduledTo?: string;
  removed?: boolean;
  // Generated from a routine and not saved yet; its id is `routineId@date`
  virtual?: boolean;
};

const VIRTUAL_ID = /^([a-f\d]{24})@(\d{4}-\d{2}-\d{2})$/i;
const OBJECT_ID = /^[a-f\d]{24}$/i;
const MAX_BACKFILL_DAYS = 60;

export const asJson = <T>(doc: MongooseDocument) => doc.toJSON() as unknown as T;

export function templateFields(r: RoutineJson) {
  return {
    title: r.title,
    description: r.description,
    category: r.category,
    startTime: r.startTime,
    endTime: r.endTime,
    icon: r.icon,
    tone: r.tone,
    reminder: r.reminder,
    notesEnabled: r.notesEnabled,
    photosEnabled: r.photosEnabled,
  };
}

export function scheduledOn(r: RoutineJson, date: string) {
  return !r.paused && r.days.includes(weekdayOf(date));
}

export function virtualActivity(r: RoutineJson, date: string): ActivityJson {
  return {
    id: `${r.id}@${date}`,
    date,
    routineId: r.id,
    ...templateFields(r),
    status: 'pending',
    photos: [],
    virtual: true,
  };
}

// Days before today keep only their saved records, so routine edits can't rewrite history
export function buildDay(date: string, routines: RoutineJson[], saved: ActivityJson[], today: string) {
  const generated =
    date >= today
      ? routines
          .filter((r) => scheduledOn(r, date) && !saved.some((s) => s.routineId === r.id))
          .map((r) => virtualActivity(r, date))
      : [];

  const positions = new Map(routines.map((r, i) => [r.id, i]));
  const position = (a: ActivityJson) => (a.routineId ? (positions.get(a.routineId) ?? -1) : -1);
  const all = [...saved, ...generated].filter((a) => !a.removed);
  const ordered = all.filter((a) => position(a) >= 0).sort((a, b) => position(a) - position(b));
  all
    .filter((a) => position(a) < 0)
    .sort((a, b) => (a.startTime ?? '99').localeCompare(b.startTime ?? '99'))
    .forEach((extra) => {
      const at = ordered.findIndex((a) => extra.startTime && a.startTime && a.startTime > extra.startTime);
      if (at === -1) ordered.push(extra);
      else ordered.splice(at, 0, extra);
    });
  return ordered;
}

export async function routinesOf(userId: Types.ObjectId) {
  const docs = await RoutineModel.find({ userId }).sort({ position: 1, createdAt: 1 });
  return docs.map((d) => asJson<RoutineJson>(d));
}

export async function loadDay(user: UserDoc, date: string) {
  const [routines, saved] = await Promise.all([
    routinesOf(user._id),
    ActivityModel.find({ userId: user._id, date }),
  ]);
  return buildDay(date, routines, saved.map((d) => asJson<ActivityJson>(d)), todayIn(user.timezone));
}

export async function findActivity(user: UserDoc, id: string): Promise<ActivityJson> {
  const virtual = VIRTUAL_ID.exec(id);
  if (!virtual) {
    const doc = OBJECT_ID.test(id) ? await ActivityModel.findOne({ _id: id, userId: user._id }) : null;
    if (!doc) throw notFound('Activity');
    return asJson<ActivityJson>(doc);
  }
  const [, routineId, date] = virtual;
  const saved = await ActivityModel.findOne({ userId: user._id, routineId, date });
  if (saved) return asJson<ActivityJson>(saved);
  const routine = await RoutineModel.findOne({ _id: routineId, userId: user._id });
  if (!routine || date < todayIn(user.timezone)) throw notFound('Activity');
  return virtualActivity(asJson<RoutineJson>(routine), date);
}

// Writing to a generated instance saves it first, snapshotting the routine as it is now
export async function materialize(user: UserDoc, id: string) {
  const virtual = VIRTUAL_ID.exec(id);
  if (!virtual) {
    const doc = OBJECT_ID.test(id) ? await ActivityModel.findOne({ _id: id, userId: user._id }) : null;
    if (!doc) throw notFound('Activity');
    return doc;
  }
  const [, routineId, date] = virtual;
  const existing = await ActivityModel.findOne({ userId: user._id, routineId, date });
  if (existing) return existing;
  const routine = await RoutineModel.findOne({ _id: routineId, userId: user._id });
  if (!routine || date < todayIn(user.timezone)) throw notFound('Activity');
  try {
    return await ActivityModel.create({
      userId: user._id,
      routineId,
      date,
      ...templateFields(asJson<RoutineJson>(routine)),
    });
  } catch (err) {
    if ((err as { code?: number }).code !== 11000) throw err;
    const raced = await ActivityModel.findOne({ userId: user._id, routineId, date });
    if (!raced) throw err;
    return raced;
  }
}

export function statusChange(status: ActivityStatus, completedAt?: Date) {
  switch (status) {
    case 'completed':
      return {
        status,
        completedAt: completedAt ?? new Date(),
        missedReason: undefined,
        missedDetails: undefined,
        rescheduledTo: undefined,
      };
    case 'missed':
      return { status, completedAt: undefined, rescheduledTo: undefined };
    case 'rescheduled':
      return { status, completedAt: undefined, missedReason: undefined, missedDetails: undefined };
    default:
      return {
        status,
        completedAt: undefined,
        missedReason: undefined,
        missedDetails: undefined,
        rescheduledTo: undefined,
      };
  }
}

// Freezes every past day's routine instances into records once that day is over
export async function ensureHistory(user: UserDoc) {
  const today = todayIn(user.timezone);
  const yesterday = shiftDay(today, -1);
  const through = user.materializedThrough;
  if (through && through >= yesterday) return;

  if (through) {
    const earliest = shiftDay(today, -MAX_BACKFILL_DAYS);
    const from = shiftDay(through, 1) > earliest ? shiftDay(through, 1) : earliest;
    const routines = await routinesOf(user._id);
    const ops: AnyBulkWriteOperation<Activity>[] = [];
    for (const date of daysBetween(from, yesterday)) {
      for (const r of routines) {
        if (!scheduledOn(r, date) || todayIn(user.timezone, new Date(r.createdAt)) > date) continue;
        ops.push({
          updateOne: {
            filter: { userId: user._id, routineId: r.id, date },
            update: {
              $setOnInsert: {
                userId: user._id,
                routineId: r.id,
                date,
                ...templateFields(r),
                status: 'pending',
                photos: [],
                removed: false,
              },
            },
            upsert: true,
          },
        } as AnyBulkWriteOperation<Activity>);
      }
    }
    if (ops.length) {
      try {
        await ActivityModel.bulkWrite(ops, { ordered: false });
      } catch (err) {
        // A parallel request already froze the same day
        if ((err as { code?: number }).code !== 11000) throw err;
      }
    }
  }

  await UserModel.updateOne({ _id: user._id }, { materializedThrough: yesterday });
  user.materializedThrough = yesterday;
}
