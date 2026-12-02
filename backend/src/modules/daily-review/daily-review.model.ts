import { Schema, model, type InferSchemaType } from 'mongoose';

import { withJson } from '../../common/utils/json.js';

const reviewSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: String, required: true },
    wentWell: { type: String, default: '' },
    improve: { type: String, default: '' },
    // Kept apart from the user's own reflection so AI text stays distinguishable
    aiSummary: String,
    aiSummaryAt: Date,
  },
  { timestamps: true },
);

reviewSchema.index({ userId: 1, date: -1 }, { unique: true });

withJson(reviewSchema);

export type DailyReview = InferSchemaType<typeof reviewSchema>;
export const DailyReviewModel = model('DailyReview', reviewSchema);
