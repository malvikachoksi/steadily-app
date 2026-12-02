import { Schema, model, type InferSchemaType } from 'mongoose';

import { tones } from '../../common/constants.js';
import { withJson } from '../../common/utils/json.js';

// Reusable template. Editing it never touches DailyActivity records already saved.
const routineSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    description: { type: String, default: '' },
    category: { type: String, default: 'Personal' },
    startTime: String,
    endTime: String,
    // 0 = Sunday … 6 = Saturday
    days: { type: [Number], default: [0, 1, 2, 3, 4, 5, 6] },
    reminder: { type: Boolean, default: true },
    icon: { type: String, default: 'event' },
    tone: { type: String, enum: tones, default: 'primary' },
    notesEnabled: { type: Boolean, default: true },
    photosEnabled: { type: Boolean, default: true },
    paused: { type: Boolean, default: false },
    position: { type: Number, default: 0 },
    clientId: String,
  },
  { timestamps: true },
);

routineSchema.index({ userId: 1, position: 1 });
routineSchema.index(
  { userId: 1, clientId: 1 },
  { unique: true, partialFilterExpression: { clientId: { $type: 'string' } } },
);

withJson(routineSchema);

export type Routine = InferSchemaType<typeof routineSchema>;
export const RoutineModel = model('Routine', routineSchema);
