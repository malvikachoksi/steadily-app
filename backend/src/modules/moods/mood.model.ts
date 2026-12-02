import { Schema, model, type InferSchemaType } from 'mongoose';

import { moodKeys } from '../../common/constants.js';
import { withJson } from '../../common/utils/json.js';

const moodSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: String, required: true },
    mood: { type: String, enum: moodKeys, required: true },
    emotions: { type: [String], default: [] },
    description: { type: String, default: '' },
    photos: { type: [String], default: [] },
  },
  { timestamps: true },
);

// One primary mood per day
moodSchema.index({ userId: 1, date: -1 }, { unique: true });

withJson(moodSchema);

export type DailyMood = InferSchemaType<typeof moodSchema>;
export const MoodModel = model('DailyMood', moodSchema);
