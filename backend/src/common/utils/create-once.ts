import type { Model, Types } from 'mongoose';

// Offline clients retry creates; a repeated clientId returns the first record instead of a duplicate
export async function createOnce<T>(
  model: Model<T>,
  userId: Types.ObjectId,
  data: Record<string, unknown> & { clientId?: string },
) {
  if (data.clientId) {
    const existing = await model.findOne({ userId, clientId: data.clientId });
    if (existing) return { doc: existing, created: false };
  }
  try {
    return { doc: await model.create({ ...data, userId } as unknown as T), created: true };
  } catch (err) {
    if (data.clientId && (err as { code?: number }).code === 11000) {
      const existing = await model.findOne({ userId, clientId: data.clientId });
      if (existing) return { doc: existing, created: false };
    }
    throw err;
  }
}
