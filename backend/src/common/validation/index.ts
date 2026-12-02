import { z } from 'zod';

import { HttpError } from '../errors/http-error.js';

export const dayKey = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Expected YYYY-MM-DD')
  .refine((v) => new Date(`${v}T00:00:00Z`).toISOString().startsWith(v), 'Invalid date');

export const monthKey = z
  .string()
  .regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Expected YYYY-MM');

export const clock = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Expected HH:mm');

export const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid id');

export const isoDate = z.iso.datetime({ offset: true }).transform((v) => new Date(v));

export const text = (max: number) => z.string().trim().max(max);

export const icon = z.string().min(1).max(64);

export const photos = z.array(z.string().max(2048)).max(10);

export const clientId = z.string().min(1).max(100).optional();

export function parse<T extends z.ZodType>(schema: T, data: unknown): z.infer<T> {
  const result = schema.safeParse(data);
  if (!result.success) {
    throw new HttpError(
      400,
      'Validation failed',
      result.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
    );
  }
  return result.data;
}
