import { Schema, model, type InferSchemaType } from 'mongoose';

import { mealRatings, mealTypes } from '../../common/constants.js';
import { withJson } from '../../common/utils/json.js';

const mealSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    meal: { type: String, enum: mealTypes, required: true },
    // Display time as the user entered it, e.g. "8:15 AM"
    time: { type: String, default: '' },
    icon: { type: String, default: 'restaurant' },
    rating: { type: String, enum: mealRatings, default: 'Good' },
    date: { type: String, required: true },
    clientId: String,
  },
  { timestamps: true },
);

mealSchema.index({ userId: 1, date: -1 });
mealSchema.index(
  { userId: 1, clientId: 1 },
  { unique: true, partialFilterExpression: { clientId: { $type: 'string' } } },
);

withJson(mealSchema);

export type Meal = InferSchemaType<typeof mealSchema>;
export const MealModel = model('Meal', mealSchema);
