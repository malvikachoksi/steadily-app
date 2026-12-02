import { z } from 'zod';

import { activityStatuses, expenseCategoryKeys, mealRatings, mealTypes, moodKeys, paymentMethods, tones } from '../common/constants.js';
import * as activities from '../modules/activities/activities.routes.js';
import * as ai from '../modules/ai-assistant/ai.routes.js';
import * as auth from '../modules/auth/auth.routes.js';
import * as review from '../modules/daily-review/daily-review.routes.js';
import * as expenses from '../modules/expenses/expenses.routes.js';
import * as journal from '../modules/journal/journal.routes.js';
import * as meals from '../modules/meals/meals.routes.js';
import * as moods from '../modules/moods/moods.routes.js';
import * as notifications from '../modules/notifications/notifications.routes.js';
import * as routines from '../modules/routines/routines.routes.js';
import * as sync from '../modules/sync/sync.routes.js';
import * as users from '../modules/users/users.routes.js';
import { profilePatchSchema, pushTokenSchema, settingsPatchSchema } from '../modules/users/users.validation.js';

// Request bodies and query params come straight from the zod validators, so the docs can't drift from validation
type JsonSchema = { properties?: Record<string, object>; required?: string[]; [k: string]: unknown };

function jsonSchema(schema: z.ZodType): JsonSchema {
  const { $schema: _, ...rest } = z.toJSONSchema(schema, { io: 'input', unrepresentable: 'any' }) as JsonSchema;
  return rest;
}

const body = (schema: z.ZodType, required = true) => ({
  required,
  content: { 'application/json': { schema: jsonSchema(schema) } },
});

const query = (schema: z.ZodType) => {
  const s = jsonSchema(schema);
  return Object.entries(s.properties ?? {}).map(([name, prop]) => ({
    name,
    in: 'query',
    required: s.required?.includes(name) ?? false,
    schema: prop,
  }));
};

const ref = (name: string) => ({ $ref: `#/components/schemas/${name}` });
const json = (schema: object, description = 'OK') => ({ description, content: { 'application/json': { schema } } });
const ok = (schema: object, description?: string) => ({ 200: json(schema, description) });
const created = (schema: object) => ({ 201: json(schema, 'Created'), 200: json(schema, 'Already created with this clientId') });
const noContent = { 204: { description: 'No content' } };
const list = (name: string) => ({ type: 'array', items: ref(name) });
const obj = (description: string) => ({ type: 'object', description });

const path = (name: string, description: string, schema: object = { type: 'string' }) => ({
  name,
  in: 'path',
  required: true,
  description,
  schema,
});
const id = path('id', 'Record id (24-char ObjectId)', { type: 'string', pattern: '^[a-f\\d]{24}$' });
const activityId = path('id', 'Saved activity id, or `routineId@YYYY-MM-DD` for a generated routine instance');
const date = path('date', 'Local day', { type: 'string', pattern: '^\\d{4}-\\d{2}-\\d{2}$', example: '2026-11-13' });
const month = path('month', 'Month', { type: 'string', pattern: '^\\d{4}-(0[1-9]|1[0-2])$', example: '2026-11' });

const errors = {
  400: { $ref: '#/components/responses/BadRequest' },
  401: { $ref: '#/components/responses/Unauthorized' },
};
const withNotFound = { ...errors, 404: { $ref: '#/components/responses/NotFound' } };

type Op = {
  summary: string;
  description?: string;
  parameters?: object[];
  requestBody?: object;
  responses: Record<string | number, object>;
  security?: object[];
};

const op = (tag: string, o: Op) => ({
  tags: [tag],
  ...o,
  responses: { ...(o.security ? { 400: errors[400] } : errors), ...o.responses },
});

const timestamps = {
  createdAt: { type: 'string', format: 'date-time' },
  updatedAt: { type: 'string', format: 'date-time' },
};
const day = { type: 'string', example: '2026-11-13' };
const clock = { type: 'string', example: '07:30' };
const strings = { type: 'array', items: { type: 'string' } };

const schemas = {
  Error: {
    type: 'object',
    required: ['error'],
    properties: {
      error: { type: 'string' },
      details: {
        type: 'array',
        items: { type: 'object', properties: { path: { type: 'string' }, message: { type: 'string' } } },
      },
    },
  },
  Settings: {
    type: 'object',
    properties: {
      reminders: { type: 'boolean' },
      dailySummary: { type: 'boolean' },
      darkMode: { type: 'boolean' },
      monthlyBudget: { type: 'number' },
      reminderLeadMinutes: { type: 'integer' },
      dailySummaryTime: clock,
    },
  },
  User: {
    type: 'object',
    properties: {
      id: { type: 'string' },
      email: { type: 'string' },
      name: { type: 'string' },
      username: { type: 'string' },
      timezone: { type: 'string', example: 'Asia/Kolkata' },
      currency: { type: 'string', example: 'INR' },
      settings: ref('Settings'),
      ...timestamps,
    },
  },
  AuthResult: {
    type: 'object',
    properties: { token: { type: 'string' }, user: ref('User') },
  },
  Routine: {
    type: 'object',
    description: 'Reusable template. Editing it never changes activity records already saved.',
    properties: {
      id: { type: 'string' },
      title: { type: 'string' },
      description: { type: 'string' },
      category: { type: 'string' },
      startTime: clock,
      endTime: clock,
      days: { type: 'array', items: { type: 'integer', minimum: 0, maximum: 6 }, description: '0 = Sunday … 6 = Saturday' },
      reminder: { type: 'boolean' },
      icon: { type: 'string' },
      tone: { enum: tones },
      notesEnabled: { type: 'boolean' },
      photosEnabled: { type: 'boolean' },
      paused: { type: 'boolean' },
      position: { type: 'integer' },
      clientId: { type: 'string' },
      ...timestamps,
    },
  },
  Activity: {
    type: 'object',
    description: 'One item on one day: a routine snapshot or a one-time activity.',
    properties: {
      id: { type: 'string', description: 'ObjectId, or `routineId@date` when `virtual` is true' },
      date: day,
      routineId: { type: 'string' },
      title: { type: 'string' },
      description: { type: 'string' },
      category: { type: 'string' },
      startTime: clock,
      endTime: clock,
      icon: { type: 'string' },
      tone: { enum: tones },
      reminder: { type: 'boolean' },
      notesEnabled: { type: 'boolean' },
      photosEnabled: { type: 'boolean' },
      status: { enum: activityStatuses },
      completedAt: { type: 'string', format: 'date-time' },
      notes: { type: 'string' },
      photos: strings,
      location: { type: 'string' },
      missedReason: { type: 'string' },
      missedDetails: { type: 'string' },
      rescheduledTo: { type: 'string', example: '2026-11-14T07:00' },
      removed: { type: 'boolean' },
      virtual: { type: 'boolean', description: 'Generated from a routine and not saved yet' },
      clientId: { type: 'string' },
      ...timestamps,
    },
  },
  Expense: {
    type: 'object',
    properties: {
      id: { type: 'string' },
      title: { type: 'string' },
      amount: { type: 'number' },
      currency: { type: 'string' },
      category: { enum: expenseCategoryKeys },
      icon: { type: 'string' },
      date: { type: 'string', format: 'date-time' },
      day: { ...day, description: "User's local day for `date`" },
      paymentMethod: { enum: paymentMethods },
      notes: { type: 'string' },
      receipt: { type: 'string' },
      activityId: { type: 'string' },
      clientId: { type: 'string' },
      ...timestamps,
    },
  },
  JournalEntry: {
    type: 'object',
    properties: {
      id: { type: 'string' },
      date: { type: 'string', format: 'date-time' },
      day,
      title: { type: 'string' },
      happened: { type: 'string' },
      best: { type: 'string' },
      learned: { type: 'string' },
      better: { type: 'string' },
      grateful: { type: 'string' },
      notes: { type: 'string' },
      photos: strings,
      draft: { type: 'boolean' },
      clientId: { type: 'string' },
      ...timestamps,
    },
  },
  Meal: {
    type: 'object',
    properties: {
      id: { type: 'string' },
      title: { type: 'string' },
      meal: { enum: mealTypes },
      time: { type: 'string', example: '8:15 AM' },
      icon: { type: 'string' },
      rating: { enum: mealRatings },
      date: day,
      clientId: { type: 'string' },
      ...timestamps,
    },
  },
  Mood: {
    type: 'object',
    properties: {
      id: { type: 'string' },
      date: day,
      mood: { enum: moodKeys },
      emotions: strings,
      description: { type: 'string' },
      photos: strings,
      ...timestamps,
    },
  },
  Notification: {
    type: 'object',
    properties: {
      id: { type: 'string' },
      category: { type: 'string', example: 'Missed Activity' },
      message: { type: 'string' },
      icon: { type: 'string' },
      tone: { enum: tones },
      link: { type: 'string', description: 'App route to open on tap' },
      read: { type: 'boolean' },
      ...timestamps,
    },
  },
  DailyReview: {
    type: 'object',
    properties: {
      id: { type: 'string' },
      date: day,
      wentWell: { type: 'string' },
      improve: { type: 'string' },
      aiSummary: { type: 'string' },
      aiSummaryAt: { type: 'string', format: 'date-time' },
      ...timestamps,
    },
  },
  AiMessage: {
    type: 'object',
    properties: {
      id: { type: 'string' },
      role: { enum: ['user', 'assistant'] },
      text: { type: 'string' },
      promptKey: { type: 'string' },
      ...timestamps,
    },
  },
  DaySummary: {
    type: 'object',
    properties: {
      date: day,
      total: { type: 'integer' },
      completed: { type: 'integer' },
      missed: { type: 'integer' },
      pending: { type: 'integer' },
      skipped: { type: 'integer' },
      rescheduled: { type: 'integer' },
      additional: { type: 'integer', description: 'One-time (non-routine) activities' },
      score: { type: 'integer', minimum: 0, maximum: 10 },
      spent: { type: 'number' },
      expenses: { type: 'integer' },
      mood: { enum: moodKeys },
      journal: { type: 'integer' },
      meals: { type: 'integer' },
      photos: { type: 'integer' },
    },
  },
};

const SYNC = 'Sync';
const A = 'Auth';
const U = 'Users & settings';
const R = 'Routines';
const ACT = 'Activities';
const D = 'Days, calendar & insights';
const M = 'Moods';
const J = 'Journal';
const ML = 'Meals';
const E = 'Expenses';
const DR = 'Daily review';
const AI = 'AI assistant';
const N = 'Notifications';
const UP = 'Uploads';
const META = 'Meta';

const paths = {
  '/sync': {
    get: op(SYNC, {
      summary: 'Load all app data in one call',
      description:
        'The app calls this once at login/launch and when it returns to the foreground, then every screen reads from its local cache. Saved activities, expenses, moods, journal, meals and reviews cover the last `days` days plus anything saved for future dates.',
      parameters: query(sync.syncQuery),
      responses: ok({
        type: 'object',
        properties: {
          today: day,
          from: day,
          user: ref('User'),
          routines: list('Routine'),
          activities: list('Activity'),
          expenses: list('Expense'),
          moods: list('Mood'),
          journal: list('JournalEntry'),
          meals: list('Meal'),
          reviews: list('DailyReview'),
          notifications: {
            type: 'object',
            properties: { items: list('Notification'), unread: { type: 'integer' } },
          },
        },
      }),
    }),
  },
  '/auth/register': {
    post: op(A, {
      summary: 'Create an account',
      security: [],
      requestBody: body(auth.registerSchema),
      responses: { 201: json(ref('AuthResult'), 'Created'), 409: json(ref('Error'), 'Email or username taken') },
    }),
  },
  '/auth/login': {
    post: op(A, {
      summary: 'Log in',
      security: [],
      requestBody: body(auth.loginSchema),
      responses: ok(ref('AuthResult')),
    }),
  },
  '/auth/logout': {
    post: op(A, { summary: 'Log out every session of this user', responses: noContent }),
  },
  '/auth/change-password': {
    post: op(A, {
      summary: 'Change password',
      description: 'Revokes all older tokens and returns a new one.',
      requestBody: body(auth.changePasswordSchema),
      responses: ok({ type: 'object', properties: { token: { type: 'string' } } }),
    }),
  },

  '/meta': {
    get: op(META, {
      summary: 'Fixed option lists',
      description:
        'expenseCategories, paymentMethods, activityCategories, activityStatuses, missedReasons, moods, emotions, mealTypes, mealRatings.',
      security: [],
      responses: ok(obj('Enum values shared by the app and API')),
    }),
  },

  '/users/me': {
    get: op(U, { summary: 'Current user', responses: ok(ref('User')) }),
    patch: op(U, { summary: 'Update profile', requestBody: body(profilePatchSchema), responses: ok(ref('User')) }),
    delete: op(U, {
      summary: 'Delete account',
      description: 'Permanently removes the user, every record they own, and their uploads.',
      requestBody: body(users.deleteAccountSchema),
      responses: noContent,
    }),
  },
  '/users/me/push-tokens': {
    post: op(U, { summary: 'Register an Expo push token', requestBody: body(pushTokenSchema), responses: noContent }),
    delete: op(U, { summary: 'Remove an Expo push token', requestBody: body(pushTokenSchema), responses: noContent }),
  },
  '/settings': {
    get: op(U, { summary: 'Get settings', responses: ok(ref('Settings')) }),
    patch: op(U, { summary: 'Update settings', requestBody: body(settingsPatchSchema), responses: ok(ref('Settings')) }),
  },

  '/routines': {
    get: op(R, { summary: 'List routines in order', responses: ok(list('Routine')) }),
    post: op(R, { summary: 'Create routine', requestBody: body(routines.createSchema), responses: created(ref('Routine')) }),
  },
  '/routines/order': {
    put: op(R, {
      summary: 'Set full routine order',
      requestBody: body(routines.orderSchema),
      responses: ok(list('Routine')),
    }),
  },
  '/routines/copy-day': {
    post: op(R, {
      summary: 'Make one weekday match another',
      description: 'Routines on `fromDay` are added to `toDay`; routines not on `fromDay` are removed from `toDay`.',
      requestBody: body(routines.copyDaySchema),
      responses: ok(list('Routine')),
    }),
  },
  '/routines/{id}': {
    parameters: [id],
    get: op(R, { summary: 'Get routine', responses: { ...withNotFound, ...ok(ref('Routine')) } }),
    patch: op(R, {
      summary: 'Update routine',
      description: 'Affects today onward. Past and already-saved records keep their snapshot.',
      requestBody: body(routines.patchSchema),
      responses: { ...withNotFound, ...ok(ref('Routine')) },
    }),
    delete: op(R, { summary: 'Delete routine (history kept)', responses: { ...withNotFound, ...noContent } }),
  },
  '/routines/{id}/move': {
    parameters: [id],
    post: op(R, {
      summary: 'Move routine up (-1) or down (+1)',
      requestBody: body(routines.moveSchema),
      responses: { ...withNotFound, ...ok(list('Routine')) },
    }),
  },

  '/daily-activities/{date}': {
    parameters: [date],
    get: op(ACT, {
      summary: 'My Day: activities for a date',
      description:
        'Saved records plus routine instances generated for today and future days (`virtual: true`). Past days show saved records only.',
      responses: ok(list('Activity')),
    }),
  },
  '/activities': {
    get: op(ACT, {
      summary: 'Activity history (saved records)',
      parameters: query(activities.historyQuery),
      responses: ok(list('Activity')),
    }),
    post: op(ACT, {
      summary: 'Create one-time activity',
      requestBody: body(activities.createSchema),
      responses: created(ref('Activity')),
    }),
  },
  '/activities/{id}': {
    parameters: [activityId],
    get: op(ACT, { summary: 'Get activity', responses: { ...withNotFound, ...ok(ref('Activity')) } }),
    patch: op(ACT, {
      summary: 'Update activity',
      description: 'Writing to a generated instance saves it first.',
      requestBody: body(activities.patchSchema),
      responses: { ...withNotFound, ...ok(ref('Activity')) },
    }),
    delete: op(ACT, {
      summary: 'Remove activity',
      description: 'A routine instance is hidden for that date only. A one-time activity is deleted.',
      responses: { ...withNotFound, ...noContent },
    }),
  },
  '/activities/{id}/toggle-complete': {
    parameters: [activityId],
    post: op(ACT, { summary: 'Toggle completed ↔ pending', responses: { ...withNotFound, ...ok(ref('Activity')) } }),
  },
  '/activities/{id}/complete': {
    parameters: [activityId],
    post: op(ACT, {
      summary: 'Mark completed with details',
      requestBody: body(activities.completeSchema, false),
      responses: { ...withNotFound, ...ok(ref('Activity')) },
    }),
  },
  '/activities/{id}/miss': {
    parameters: [activityId],
    post: op(ACT, {
      summary: 'Mark missed with a reason',
      description: 'Also creates a "Missed Activity" notification.',
      requestBody: body(activities.missSchema),
      responses: { ...withNotFound, ...ok(ref('Activity')) },
    }),
  },
  '/activities/{id}/skip': {
    parameters: [activityId],
    post: op(ACT, { summary: 'Mark skipped', responses: { ...withNotFound, ...ok(ref('Activity')) } }),
  },
  '/activities/{id}/reschedule': {
    parameters: [activityId],
    post: op(ACT, {
      summary: 'Reschedule',
      description: 'Marks the original as rescheduled and creates a one-time copy at the new date and time.',
      requestBody: body(activities.rescheduleSchema),
      responses: {
        ...withNotFound,
        201: json({ type: 'object', properties: { original: ref('Activity'), moved: ref('Activity') } }, 'Created'),
      },
    }),
  },
  '/activities/{id}/photos': {
    parameters: [activityId],
    post: op(ACT, {
      summary: 'Attach photo URL (max 10)',
      requestBody: body(activities.photoSchema),
      responses: { ...withNotFound, ...ok(ref('Activity')) },
    }),
    delete: op(ACT, {
      summary: 'Detach photo URL',
      requestBody: body(activities.photoSchema),
      responses: { ...withNotFound, ...ok(ref('Activity')) },
    }),
  },

  '/days/{date}': {
    parameters: [date],
    get: op(D, {
      summary: 'Everything recorded on one day',
      responses: ok({
        type: 'object',
        properties: {
          date: day,
          summary: ref('DaySummary'),
          activities: list('Activity'),
          expenses: list('Expense'),
          journal: list('JournalEntry'),
          mood: { oneOf: [ref('Mood'), { type: 'null' }] },
          meals: list('Meal'),
          review: { oneOf: [ref('DailyReview'), { type: 'null' }] },
        },
      }),
    }),
  },
  '/calendar/{month}': {
    parameters: [month],
    get: op(D, {
      summary: 'Month calendar with a summary per day',
      responses: ok({
        type: 'object',
        properties: {
          month: { type: 'string' },
          today: day,
          days: { type: 'array', items: { allOf: [ref('DaySummary'), { properties: { future: { type: 'boolean' } } }] } },
        },
      }),
    }),
  },
  '/insights/weekly': {
    get: op(D, {
      summary: 'Last 7 days insights',
      description:
        'from, to, streak, completion {total, done, rate}, spent, categories, mostMissed, weekdays {strongest, weakest}, moodCorrelation, days (DaySummary[]).',
      responses: ok(obj('Weekly insights')),
    }),
  },
  '/reports/monthly/{month}': {
    parameters: [month],
    get: op(D, {
      summary: 'Monthly report',
      description:
        'month, title, tasks, expenses, journal, meals, habits, currency, shareText. With `format=text` returns plain text for sharing.',
      parameters: [{ name: 'format', in: 'query', schema: { enum: ['json', 'text'], default: 'json' } }],
      responses: {
        200: {
          description: 'OK',
          content: { 'application/json': { schema: obj('Monthly report') }, 'text/plain': { schema: { type: 'string' } } },
        },
      },
    }),
  },

  '/moods': {
    get: op(M, { summary: 'List moods', parameters: query(moods.rangeQuery), responses: ok(list('Mood')) }),
  },
  '/moods/history': {
    get: op(M, {
      summary: 'Mood history with stats (default last 30 days)',
      parameters: query(moods.rangeQuery),
      responses: ok({
        type: 'object',
        properties: {
          from: day,
          to: day,
          moods: list('Mood'),
          counts: { type: 'array', items: { type: 'object' } },
          averageScore: { type: ['number', 'null'] },
          topEmotions: {
            type: 'array',
            items: { type: 'object', properties: { emotion: { type: 'string' }, count: { type: 'integer' } } },
          },
        },
      }),
    }),
  },
  '/moods/{date}': {
    parameters: [date],
    get: op(M, { summary: "Get a day's mood", responses: { ...withNotFound, ...ok(ref('Mood')) } }),
    put: op(M, { summary: "Save a day's mood (replaces)", requestBody: body(moods.saveSchema), responses: ok(ref('Mood')) }),
    delete: op(M, { summary: "Delete a day's mood", responses: { ...withNotFound, ...noContent } }),
  },

  '/journal': {
    get: op(J, {
      summary: 'List / search journal entries',
      description: '`q` searches all text fields.',
      parameters: query(journal.listQuery),
      responses: ok(list('JournalEntry')),
    }),
    post: op(J, {
      summary: 'Create journal entry',
      requestBody: body(journal.createSchema),
      responses: created(ref('JournalEntry')),
    }),
  },
  '/journal/{id}': {
    parameters: [id],
    get: op(J, { summary: 'Get journal entry', responses: { ...withNotFound, ...ok(ref('JournalEntry')) } }),
    patch: op(J, {
      summary: 'Update journal entry',
      requestBody: body(journal.patchSchema),
      responses: { ...withNotFound, ...ok(ref('JournalEntry')) },
    }),
    delete: op(J, { summary: 'Delete journal entry', responses: { ...withNotFound, ...noContent } }),
  },

  '/meals': {
    get: op(ML, { summary: 'List meals', parameters: query(meals.listQuery), responses: ok(list('Meal')) }),
    post: op(ML, { summary: 'Log meal', requestBody: body(meals.createSchema), responses: created(ref('Meal')) }),
  },
  '/meals/{id}': {
    parameters: [id],
    get: op(ML, { summary: 'Get meal', responses: { ...withNotFound, ...ok(ref('Meal')) } }),
    patch: op(ML, {
      summary: 'Update meal',
      requestBody: body(meals.patchSchema),
      responses: { ...withNotFound, ...ok(ref('Meal')) },
    }),
    delete: op(ML, { summary: 'Delete meal', responses: { ...withNotFound, ...noContent } }),
  },

  '/expenses': {
    get: op(E, { summary: 'List expenses', parameters: query(expenses.listQuery), responses: ok(list('Expense')) }),
    post: op(E, {
      summary: 'Add expense',
      description: 'Creates an "Expense Logged" notification and checks the monthly budget.',
      requestBody: body(expenses.createSchema),
      responses: created(ref('Expense')),
    }),
  },
  '/expenses/reports': {
    get: op(E, {
      summary: 'Spending report for a day / week / month',
      description:
        'period, from, to, total, count, categories, paymentMethods, biggest (top 5), daily, previous {from, to, total}, budget (month only).',
      parameters: query(expenses.reportQuery),
      responses: ok(obj('Expense report')),
    }),
  },
  '/expenses/{id}': {
    parameters: [id],
    get: op(E, { summary: 'Get expense', responses: { ...withNotFound, ...ok(ref('Expense')) } }),
    patch: op(E, {
      summary: 'Update expense',
      requestBody: body(expenses.patchSchema),
      responses: { ...withNotFound, ...ok(ref('Expense')) },
    }),
    delete: op(E, { summary: 'Delete expense', responses: { ...withNotFound, ...noContent } }),
  },

  '/daily-review/{date}': {
    parameters: [date],
    get: op(DR, {
      summary: 'Daily review screen data',
      responses: ok({
        type: 'object',
        properties: {
          date: day,
          review: ref('DailyReview'),
          summary: ref('DaySummary'),
          completed: list('Activity'),
          missed: list('Activity'),
          pending: list('Activity'),
          additional: list('Activity'),
          mood: { oneOf: [ref('Mood'), { type: 'null' }] },
        },
      }),
    }),
    put: op(DR, { summary: 'Save reflection', requestBody: body(review.saveSchema), responses: ok(ref('DailyReview')) }),
  },
  '/daily-review/{date}/ai-summary': {
    parameters: [date],
    post: op(DR, { summary: 'Generate and save AI summary', responses: ok(ref('DailyReview')) }),
  },

  '/ai/prompts': {
    get: op(AI, {
      summary: 'Preset prompts',
      responses: ok({
        type: 'array',
        items: { type: 'object', properties: { key: { type: 'string' }, label: { type: 'string' } } },
      }),
    }),
  },
  '/ai/ask': {
    post: op(AI, {
      summary: 'Ask the assistant',
      description: 'Send a preset `prompt` key or a free-text `question`. Answers come only from saved records.',
      requestBody: body(ai.askSchema),
      responses: ok({
        type: 'object',
        properties: { answer: { type: 'string' }, messages: list('AiMessage') },
      }),
    }),
  },
  '/ai/conversation': {
    get: op(AI, {
      summary: 'Chat history (oldest first)',
      parameters: [{ name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 200, default: 50 } }],
      responses: ok(list('AiMessage')),
    }),
    delete: op(AI, { summary: 'Clear chat history', responses: noContent }),
  },
  '/ai/daily-summary': {
    get: op(AI, {
      summary: 'Summary for a day (default today)',
      parameters: [{ name: 'date', in: 'query', schema: day }],
      responses: ok({ type: 'object', properties: { date: day, summary: { type: 'string' } } }),
    }),
  },
  '/ai/weekly-insights': {
    get: op(AI, {
      summary: 'Weekly report text',
      responses: ok({ type: 'object', properties: { summary: { type: 'string' } } }),
    }),
  },
  '/ai/tomorrow-plan': {
    get: op(AI, {
      summary: "Tomorrow's plan and today's unfinished items",
      responses: ok({ type: 'object', properties: { summary: { type: 'string' }, unfinished: list('Activity') } }),
    }),
  },
  '/ai/carry-over': {
    post: op(AI, {
      summary: 'Copy an unfinished activity to tomorrow',
      description: 'Creates a one-time activity. The routine stays untouched.',
      requestBody: body(ai.carryOverSchema),
      responses: { ...withNotFound, 201: json(ref('Activity'), 'Created') },
    }),
  },

  '/notifications': {
    get: op(N, {
      summary: 'List notifications (newest first)',
      parameters: query(notifications.listQuery),
      responses: ok({
        type: 'object',
        properties: { items: list('Notification'), unread: { type: 'integer' } },
      }),
    }),
    delete: op(N, { summary: 'Clear all notifications', responses: noContent }),
  },
  '/notifications/read-all': {
    post: op(N, { summary: 'Mark all read', responses: noContent }),
  },
  '/notifications/{id}/read': {
    parameters: [id],
    patch: op(N, { summary: 'Mark one read', responses: { ...withNotFound, ...ok(ref('Notification')) } }),
  },
  '/notifications/{id}': {
    parameters: [id],
    delete: op(N, { summary: 'Delete notification', responses: { ...withNotFound, ...noContent } }),
  },

  '/uploads': {
    post: op(UP, {
      summary: 'Upload an image (JPEG, PNG, WebP, HEIC; max 8 MB)',
      description: 'Returns a private URL. Fetch it with `GET /api/v1{url}` and your token.',
      requestBody: {
        required: true,
        content: {
          'multipart/form-data': {
            schema: { type: 'object', required: ['file'], properties: { file: { type: 'string', format: 'binary' } } },
          },
        },
      },
      responses: { 201: json({ type: 'object', properties: { url: { type: 'string', example: '/uploads/<userId>/<file>.jpg' } } }, 'Created') },
    }),
  },
  '/uploads/{userId}/{file}': {
    parameters: [path('userId', 'Owner id (must be you)'), path('file', 'Stored file name')],
    get: op(UP, {
      summary: 'Download your own upload',
      responses: { ...withNotFound, 200: { description: 'Image', content: { 'image/*': { schema: { type: 'string', format: 'binary' } } } } },
    }),
  },
};

export const openApiSpec = {
  openapi: '3.1.0',
  info: {
    title: 'Steadily API',
    version: '1.0.0',
    description:
      'Daily routines, activities, moods, journal, meals, expenses, reviews and insights. Dates are the user\'s local day as `YYYY-MM-DD`; times are `HH:mm`. Create endpoints accept an optional `clientId` so offline retries return the first record instead of a duplicate.',
  },
  servers: [{ url: '/api/v1' }],
  security: [{ bearerAuth: [] }],
  tags: [SYNC, A, U, R, ACT, D, M, J, ML, E, DR, AI, N, UP, META].map((name) => ({ name })),
  components: {
    securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } },
    responses: {
      BadRequest: json(ref('Error'), 'Validation failed'),
      Unauthorized: json(ref('Error'), 'Missing or invalid token'),
      NotFound: json(ref('Error'), 'Not found'),
    },
    schemas,
  },
  paths,
};
