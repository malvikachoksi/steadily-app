import { Router } from 'express';
import { z } from 'zod';

import { HttpError } from '../../common/errors/http-error.js';
import { shiftDay, todayIn } from '../../common/utils/date.js';
import { dayKey, parse } from '../../common/validation/index.js';
import { currentUser } from '../../middleware/auth.js';
import { findActivity } from '../activities/activities.service.js';
import { ActivityModel } from '../activities/activity.model.js';
import { loadAppData } from '../insights/insights.service.js';
import type { UserDoc } from '../users/user.model.js';
import { AiMessageModel } from './ai-message.model.js';
import {
  answerQuestion,
  assistantPrompts,
  dailySummary,
  tomorrowPlan,
  unfinishedToday,
  weeklyReport,
} from './assistant.js';

export const askSchema = z
  .object({
    prompt: z.enum(assistantPrompts.map((p) => p.key) as [string, ...string[]]).optional(),
    question: z.string().trim().min(1).max(500).optional(),
  })
  .refine((v) => v.prompt || v.question, 'Send a prompt key or a question');

export const carryOverSchema = z.object({ activityId: z.string().min(1).max(60) });

// The assistant looks back at most 30 days and forward one, so this window covers every answer
async function assistantData(user: UserDoc) {
  const today = todayIn(user.timezone);
  return loadAppData(user, shiftDay(today, -30), shiftDay(today, 1));
}

export const aiRouter = Router();

aiRouter.get('/prompts', (_req, res) => {
  res.json(assistantPrompts.map(({ key, label }) => ({ key, label })));
});

aiRouter.post('/ask', async (req, res) => {
  const user = currentUser(req);
  const { prompt, question } = parse(askSchema, req.body);
  const data = await assistantData(user);
  const preset = assistantPrompts.find((p) => p.key === prompt);
  const answer = preset ? preset.run(data) : answerQuestion(question!, data);
  const [asked, replied] = await AiMessageModel.create([
    { userId: user._id, role: 'user', text: preset?.label ?? question!, promptKey: preset?.key },
    { userId: user._id, role: 'assistant', text: answer, promptKey: preset?.key },
  ]);
  res.json({ answer, messages: [asked, replied] });
});

aiRouter.get('/conversation', async (req, res) => {
  const user = currentUser(req);
  const { limit } = parse(z.object({ limit: z.coerce.number().int().min(1).max(200).default(50) }), req.query);
  const messages = await AiMessageModel.find({ userId: user._id }).sort({ createdAt: -1 }).limit(limit);
  res.json(messages.reverse());
});

aiRouter.delete('/conversation', async (req, res) => {
  await AiMessageModel.deleteMany({ userId: currentUser(req)._id });
  res.status(204).end();
});

aiRouter.get('/daily-summary', async (req, res) => {
  const user = currentUser(req);
  const { date } = parse(z.object({ date: dayKey.optional() }), req.query);
  const day = date ?? todayIn(user.timezone);
  const data = await loadAppData(user, day, day);
  res.json({ date: day, summary: dailySummary(day, data) });
});

aiRouter.get('/weekly-insights', async (req, res) => {
  const data = await assistantData(currentUser(req));
  res.json({ summary: weeklyReport(data) });
});

aiRouter.get('/tomorrow-plan', async (req, res) => {
  const data = await assistantData(currentUser(req));
  res.json({ summary: tomorrowPlan(data), unfinished: unfinishedToday(data) });
});

// "Add to tomorrow": copies one unfinished activity as a one-time item; the routine stays untouched
aiRouter.post('/carry-over', async (req, res) => {
  const user = currentUser(req);
  const { activityId } = parse(carryOverSchema, req.body);
  const source = await findActivity(user, activityId);
  if (source.status === 'completed') throw new HttpError(400, 'That activity is already done');
  const moved = await ActivityModel.create({
    userId: user._id,
    date: shiftDay(todayIn(user.timezone), 1),
    title: source.title,
    description: source.description,
    category: source.category,
    startTime: source.startTime,
    endTime: source.endTime,
    icon: source.icon,
    tone: source.tone,
    reminder: source.reminder,
    notesEnabled: source.notesEnabled,
    photosEnabled: source.photosEnabled,
  });
  res.status(201).json(moved);
});
