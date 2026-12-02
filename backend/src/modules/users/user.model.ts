import { Schema, model, type HydratedDocument, type InferSchemaType } from 'mongoose';

import { DEFAULT_MONTHLY_BUDGET } from '../../common/constants.js';
import { withJson } from '../../common/utils/json.js';

const settingsSchema = new Schema(
  {
    reminders: { type: Boolean, default: true },
    dailySummary: { type: Boolean, default: true },
    darkMode: { type: Boolean, default: false },
    monthlyBudget: { type: Number, default: DEFAULT_MONTHLY_BUDGET, min: 0 },
    reminderLeadMinutes: { type: Number, default: 15, min: 0, max: 120 },
    dailySummaryTime: { type: String, default: '21:00' },
  },
  { _id: false },
);

const userSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    name: { type: String, required: true, trim: true },
    username: { type: String, lowercase: true, trim: true },
    timezone: { type: String, default: 'Asia/Kolkata' },
    currency: { type: String, default: 'INR' },
    settings: { type: settingsSchema, default: () => ({}) },
    pushTokens: { type: [String], default: [] },
    // Bumped on logout/password change so every older token stops working
    tokenVersion: { type: Number, default: 0 },
    // Last local day whose routine instances were frozen into DailyActivity records
    materializedThrough: { type: String },
  },
  { timestamps: true },
);

userSchema.index(
  { username: 1 },
  { unique: true, partialFilterExpression: { username: { $type: 'string' } } },
);

withJson(userSchema, ['passwordHash', 'tokenVersion', 'pushTokens', 'materializedThrough']);

export type User = InferSchemaType<typeof userSchema>;
export type UserDoc = HydratedDocument<User>;
export const UserModel = model('User', userSchema);
