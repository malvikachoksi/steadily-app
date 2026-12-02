import { Schema, model, type InferSchemaType } from 'mongoose';

import { tones } from '../../common/constants.js';
import { withJson } from '../../common/utils/json.js';

const notificationSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    category: { type: String, required: true },
    message: { type: String, required: true },
    icon: { type: String, default: 'notifications' },
    tone: { type: String, enum: tones, default: 'primary' },
    // Route the app opens when the notification is tapped
    link: String,
    read: { type: Boolean, default: false },
    // Prevents the same reminder or alert from firing twice
    dedupeKey: String,
  },
  { timestamps: true },
);

notificationSchema.index({ userId: 1, createdAt: -1 });
notificationSchema.index(
  { userId: 1, dedupeKey: 1 },
  { unique: true, partialFilterExpression: { dedupeKey: { $type: 'string' } } },
);

withJson(notificationSchema, ['dedupeKey']);

export type Notification = InferSchemaType<typeof notificationSchema>;
export const NotificationModel = model('Notification', notificationSchema);
