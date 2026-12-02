import cors from 'cors';
import express, { Router } from 'express';
import helmet from 'helmet';
import swaggerUi from 'swagger-ui-express';

import { HttpError } from './common/errors/http-error.js';
import { env } from './config/env.js';
import { openApiSpec } from './docs/openapi.js';
import { runReminderTick } from './jobs/reminders.js';
import { requireAuth } from './middleware/auth.js';
import { errorHandler, notFoundHandler } from './middleware/error-handler.js';
import { activitiesRouter, dailyActivitiesRouter } from './modules/activities/activities.routes.js';
import { aiRouter } from './modules/ai-assistant/ai.routes.js';
import { authRouter } from './modules/auth/auth.routes.js';
import { dailyReviewRouter } from './modules/daily-review/daily-review.routes.js';
import { expensesRouter } from './modules/expenses/expenses.routes.js';
import { calendarRouter, daysRouter, insightsRouter, reportsRouter } from './modules/insights/insights.routes.js';
import { journalRouter } from './modules/journal/journal.routes.js';
import { mealsRouter } from './modules/meals/meals.routes.js';
import { metaRouter } from './modules/meta/meta.routes.js';
import { moodsRouter } from './modules/moods/moods.routes.js';
import { notificationsRouter } from './modules/notifications/notifications.routes.js';
import { routinesRouter } from './modules/routines/routines.routes.js';
import { uploadsRouter } from './modules/uploads/uploads.routes.js';
import { syncRouter } from './modules/sync/sync.routes.js';
import { settingsRouter, usersRouter } from './modules/users/users.routes.js';

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(helmet());
  app.use(cors({ origin: env.corsOrigins.length ? env.corsOrigins : env.nodeEnv !== 'production' }));
  app.use(express.json({ limit: '1mb' }));

  app.get('/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Serverless hosts can't keep the in-process ticker alive, so a scheduler calls this instead
  app.get('/cron/reminders', async (req, res) => {
    if (!env.cronSecret || req.get('authorization') !== `Bearer ${env.cronSecret}`) throw new HttpError(401, 'Unauthorized');
    await runReminderTick();
    res.json({ ok: true });
  });

  if (env.nodeEnv !== 'production') {
    app.get('/api/docs.json', (_req, res) => {
      res.json(openApiSpec);
    });
    app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openApiSpec, { customSiteTitle: 'Steadily API' }));
  }

  const api = Router();
  api.use('/auth', authRouter);
  api.use('/meta', metaRouter);

  const secured = Router();
  secured.use(requireAuth);
  secured.use('/sync', syncRouter);
  secured.use('/users', usersRouter);
  secured.use('/settings', settingsRouter);
  secured.use('/routines', routinesRouter);
  secured.use('/daily-activities', dailyActivitiesRouter);
  secured.use('/activities', activitiesRouter);
  secured.use('/days', daysRouter);
  secured.use('/moods', moodsRouter);
  secured.use('/journal', journalRouter);
  secured.use('/meals', mealsRouter);
  secured.use('/expenses', expensesRouter);
  secured.use('/calendar', calendarRouter);
  secured.use('/daily-review', dailyReviewRouter);
  secured.use('/insights', insightsRouter);
  secured.use('/reports', reportsRouter);
  secured.use('/ai', aiRouter);
  secured.use('/notifications', notificationsRouter);
  secured.use('/uploads', uploadsRouter);
  api.use(secured);

  app.use('/api/v1', api);
  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
