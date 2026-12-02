import type { Schema } from 'mongoose';

// Responses use `id` and string ids, matching the mobile app's types
export function withJson(schema: Schema, hidden: string[] = []) {
  schema.set('toJSON', {
    versionKey: false,
    flattenObjectIds: true,
    transform(_doc, ret: Record<string, unknown>) {
      ret.id = String(ret._id);
      delete ret._id;
      delete ret.userId;
      for (const key of hidden) delete ret[key];
      return ret;
    },
  });
  return schema;
}
