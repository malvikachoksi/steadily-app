import { Schema, model, type InferSchemaType } from 'mongoose';

import { expenseCategoryKeys, paymentMethods } from '../../common/constants.js';
import { withJson } from '../../common/utils/json.js';

const expenseSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'INR' },
    category: { type: String, enum: expenseCategoryKeys, required: true },
    icon: { type: String, default: 'more-horiz' },
    date: { type: Date, required: true },
    // The user's local calendar day for `date`, used for every per-day report
    day: { type: String, required: true },
    paymentMethod: { type: String, enum: paymentMethods, default: 'UPI' },
    notes: String,
    receipt: String,
    // Optional on purpose: expenses and activity completions are independent records
    activityId: String,
    clientId: String,
  },
  { timestamps: true },
);

expenseSchema.index({ userId: 1, day: -1 });
expenseSchema.index({ userId: 1, activityId: 1 });
expenseSchema.index(
  { userId: 1, clientId: 1 },
  { unique: true, partialFilterExpression: { clientId: { $type: 'string' } } },
);

withJson(expenseSchema);

export type Expense = InferSchemaType<typeof expenseSchema>;
export const ExpenseModel = model('Expense', expenseSchema);
