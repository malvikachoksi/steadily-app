import { Schema, model, type InferSchemaType } from 'mongoose';

import { withJson } from '../../common/utils/json.js';

const journalSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: Date, required: true },
    day: { type: String, required: true },
    title: { type: String, default: '' },
    happened: { type: String, default: '' },
    best: { type: String, default: '' },
    learned: { type: String, default: '' },
    better: { type: String, default: '' },
    grateful: { type: String, default: '' },
    notes: { type: String, default: '' },
    photos: { type: [String], default: [] },
    draft: { type: Boolean, default: false },
    clientId: String,
  },
  { timestamps: true },
);

journalSchema.index({ userId: 1, day: -1 });
journalSchema.index(
  { userId: 1, clientId: 1 },
  { unique: true, partialFilterExpression: { clientId: { $type: 'string' } } },
);

withJson(journalSchema);

export type JournalEntry = InferSchemaType<typeof journalSchema>;
export const JournalModel = model('JournalEntry', journalSchema);
