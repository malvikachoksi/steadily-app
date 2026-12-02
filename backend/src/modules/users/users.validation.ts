import { z } from 'zod';

import { isValidTimeZone } from '../../common/utils/date.js';
import { clock } from '../../common/validation/index.js';

export const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9_.]{3,30}$/, 'Use 3–30 letters, numbers, dots or underscores');

export const profilePatchSchema = z
  .object({
    name: z.string().trim().min(1).max(80),
    email: z.email().max(200),
    username: usernameSchema,
    timezone: z.string().refine(isValidTimeZone, 'Unknown timezone'),
    currency: z.string().length(3).toUpperCase(),
  })
  .partial();

export const settingsPatchSchema = z
  .object({
    reminders: z.boolean(),
    dailySummary: z.boolean(),
    darkMode: z.boolean(),
    monthlyBudget: z.number().min(0).max(1e9),
    reminderLeadMinutes: z.number().int().min(0).max(120),
    dailySummaryTime: clock,
  })
  .partial();

export const pushTokenSchema = z.object({
  token: z.string().regex(/^(Exponent|Expo)PushToken\[.+\]$/, 'Expected an Expo push token'),
});
