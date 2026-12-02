import { Schema, model, type InferSchemaType } from 'mongoose';

import { activityStatuses, tones } from '../../common/constants.js';
import { withJson } from '../../common/utils/json.js';

// A date-specific instance: either a routine snapshot or a one-time activity
const activitySchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: String, required: true },
    routineId: { type: Schema.Types.ObjectId, ref: 'Routine' },
    title: { type: String, required: true },
    description: { type: String, default: '' },
    category: { type: String, default: 'Personal' },
    startTime: String,
    endTime: String,
    icon: { type: String, default: 'event' },
    tone: { type: String, enum: tones, default: 'primary' },
    reminder: { type: Boolean, default: true },
    notesEnabled: { type: Boolean, default: true },
    photosEnabled: { type: Boolean, default: true },
    status: { type: String, enum: activityStatuses, default: 'pending' },
    completedAt: Date,
    notes: String,
    photos: { type: [String], default: [] },
    location: String,
    missedReason: String,
    missedDetails: String,
    rescheduledTo: String,
    removed: { type: Boolean, default: false },
    clientId: String,
  },
  { timestamps: true },
);

activitySchema.index({ userId: 1, date: 1 });
activitySchema.index({ userId: 1, status: 1, date: -1 });
// One saved instance per routine per day, so concurrent first-touches can't duplicate it
activitySchema.index(
  { userId: 1, routineId: 1, date: 1 },
  { unique: true, partialFilterExpression: { routineId: { $type: 'objectId' } } },
);
activitySchema.index(
  { userId: 1, clientId: 1 },
  { unique: true, partialFilterExpression: { clientId: { $type: 'string' } } },
);

withJson(activitySchema);

export type Activity = InferSchemaType<typeof activitySchema>;
export const ActivityModel = model('Activity', activitySchema);
