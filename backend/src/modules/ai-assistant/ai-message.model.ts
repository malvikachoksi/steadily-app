import { Schema, model, type InferSchemaType } from 'mongoose';

import { withJson } from '../../common/utils/json.js';

const aiMessageSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    role: { type: String, enum: ['user', 'assistant'], required: true },
    text: { type: String, required: true },
    promptKey: String,
  },
  { timestamps: true },
);

aiMessageSchema.index({ userId: 1, createdAt: -1 });

withJson(aiMessageSchema);

export type AiMessage = InferSchemaType<typeof aiMessageSchema>;
export const AiMessageModel = model('AiMessage', aiMessageSchema);
