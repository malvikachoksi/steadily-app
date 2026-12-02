import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

process.env.UPLOAD_DIR = `/tmp/tickora-test-uploads-${process.pid}`;

const { createApp } = await import('../src/app.js');
const { connectDb, disconnectDb } = await import('../src/config/db.js');
const { remindUser } = await import('../src/jobs/reminders.js');
const { UserModel } = await import('../src/modules/users/user.model.js');
const { RoutineModel } = await import('../src/modules/routines/routine.model.js');
const { shiftDay, weekdayOf } = await import('../src/common/utils/date.js');

const app = createApp();
const today = new Date().toISOString().slice(0, 10);
const tomorrow = shiftDay(today, 1);

type Session = { token: string; id: string; auth: (r: request.Test) => request.Test };

async function signUp(email: string): Promise<Session> {
  const res = await request(app)
    .post('/api/v1/auth/register')
    .send({ name: 'Test User', email, password: 'password123', timezone: 'UTC' })
    .expect(201);
  const token = res.body.token as string;
  return { token, id: res.body.user.id, auth: (r) => r.set('Authorization', `Bearer ${token}`) };
}

let a: Session;
let b: Session;

beforeAll(async () => {
  await connectDb(`mongodb://127.0.0.1:27017/tickora_test_${process.pid}`);
  a = await signUp('a@example.com');
  b = await signUp('b@example.com');
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await disconnectDb();
});

describe('auth', () => {
  it('rejects requests without a token', async () => {
    await request(app).get('/api/v1/users/me').expect(401);
  });

  it('logs in and hides secrets', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'A@example.com', password: 'password123' })
      .expect(200);
    expect(res.body.user.email).toBe('a@example.com');
    expect(res.body.user.passwordHash).toBeUndefined();
    expect(res.body.user.tokenVersion).toBeUndefined();
  });

  it('rejects a wrong password and duplicate email', async () => {
    await request(app).post('/api/v1/auth/login').send({ email: 'a@example.com', password: 'nope' }).expect(401);
    await request(app)
      .post('/api/v1/auth/register')
      .send({ name: 'X', email: 'a@example.com', password: 'password123' })
      .expect(409);
  });

  it('logout revokes the token', async () => {
    const c = await signUp('c@example.com');
    await c.auth(request(app).post('/api/v1/auth/logout')).expect(204);
    await c.auth(request(app).get('/api/v1/users/me')).expect(401);
  });

  it('validates input', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({ email: 'bad' }).expect(400);
    expect(res.body.details.length).toBeGreaterThan(0);
  });
});

describe('profile and settings', () => {
  it('updates profile and settings', async () => {
    const res = await a.auth(request(app).patch('/api/v1/users/me')).send({ name: 'Priya', username: 'Priya_S' }).expect(200);
    expect(res.body.username).toBe('priya_s');
    const settings = await a.auth(request(app).patch('/api/v1/settings')).send({ darkMode: true }).expect(200);
    expect(settings.body.darkMode).toBe(true);
    expect(settings.body.reminders).toBe(true);
  });
});

describe('routines and my day', () => {
  let walkId: string;
  let lunchId: string;

  it('generates today from routines in routine order', async () => {
    walkId = (
      await a.auth(request(app).post('/api/v1/routines')).send({ title: 'Walk', startTime: '18:30', category: 'Health' }).expect(201)
    ).body.id;
    lunchId = (
      await a.auth(request(app).post('/api/v1/routines')).send({ title: 'Lunch', startTime: '13:00', category: 'Meals' }).expect(201)
    ).body.id;
    await a.auth(request(app).post('/api/v1/activities')).send({ title: 'Dentist', date: today, startTime: '20:00' }).expect(201);

    const day = (await a.auth(request(app).get(`/api/v1/daily-activities/${today}`)).expect(200)).body;
    expect(day.map((x: { title: string }) => x.title)).toEqual(['Walk', 'Lunch', 'Dentist']);
    expect(day[0].id).toBe(`${walkId}@${today}`);
    expect(day[0].virtual).toBe(true);
  });

  it('completing a generated activity saves a snapshot that routine edits do not change', async () => {
    const done = (await a.auth(request(app).post(`/api/v1/activities/${lunchId}@${today}/complete`)).send({ notes: 'Dal' }).expect(200)).body;
    expect(done.status).toBe('completed');
    expect(done.completedAt).toBeTruthy();
    expect(done.id).toMatch(/^[a-f\d]{24}$/);

    await a.auth(request(app).patch(`/api/v1/routines/${lunchId}`)).send({ title: 'Big lunch' }).expect(200);
    const todayList = (await a.auth(request(app).get(`/api/v1/daily-activities/${today}`))).body;
    expect(todayList.find((x: { id: string }) => x.id === done.id).title).toBe('Lunch');
    const tomorrowList = (await a.auth(request(app).get(`/api/v1/daily-activities/${tomorrow}`))).body;
    expect(tomorrowList.map((x: { title: string }) => x.title)).toContain('Big lunch');

    const again = (await a.auth(request(app).post(`/api/v1/activities/${lunchId}@${today}/toggle-complete`)).expect(200)).body;
    expect(again.id).toBe(done.id);
    expect(again.status).toBe('pending');
  });

  it('miss, reschedule and remove follow the routine rules', async () => {
    const missed = (
      await a.auth(request(app).post(`/api/v1/activities/${walkId}@${today}/miss`)).send({ reason: 'busy', details: 'Meeting' }).expect(200)
    ).body;
    expect(missed.missedReason).toBe('busy');
    const notes = (await a.auth(request(app).get('/api/v1/notifications'))).body;
    expect(notes.items.some((n: { category: string }) => n.category === 'Missed Activity')).toBe(true);

    const res = (
      await a.auth(request(app).post(`/api/v1/activities/${missed.id}/reschedule`)).send({ date: tomorrow, startTime: '07:00' }).expect(201)
    ).body;
    expect(res.original.status).toBe('rescheduled');
    expect(res.original.missedReason).toBeUndefined();
    expect(res.moved.date).toBe(tomorrow);

    await a.auth(request(app).delete(`/api/v1/activities/${missed.id}`)).expect(204);
    const todayList = (await a.auth(request(app).get(`/api/v1/daily-activities/${today}`))).body;
    expect(todayList.map((x: { title: string }) => x.title)).not.toContain('Walk');
    const tomorrowList = (await a.auth(request(app).get(`/api/v1/daily-activities/${tomorrow}`))).body;
    expect(tomorrowList.filter((x: { title: string }) => x.title === 'Walk')).toHaveLength(2);
  });

  it('reorders and copies routine days', async () => {
    const moved = (await a.auth(request(app).post(`/api/v1/routines/${lunchId}/move`)).send({ delta: -1 }).expect(200)).body;
    expect(moved[0].id).toBe(lunchId);
    const from = weekdayOf(today);
    const to = (from + 1) % 7;
    await a.auth(request(app).patch(`/api/v1/routines/${walkId}`)).send({ days: [to] }).expect(200);
    const copied = (await a.auth(request(app).post('/api/v1/routines/copy-day')).send({ fromDay: from, toDay: to }).expect(200)).body;
    expect(copied.find((r: { id: string }) => r.id === walkId).days).not.toContain(to);
    expect(copied.find((r: { id: string }) => r.id === lunchId).days).toContain(to);
  });

  it('freezes past days into records once they are over', async () => {
    const user = await UserModel.findById(b.id);
    const routine = await RoutineModel.create({ userId: b.id, title: 'Water', days: [0, 1, 2, 3, 4, 5, 6] });
    await RoutineModel.updateOne({ _id: routine._id }, { createdAt: new Date(Date.now() - 10 * 864e5) }, { timestamps: false, overwriteImmutable: true });
    user!.materializedThrough = shiftDay(today, -4);
    await user!.save();

    const past = (await b.auth(request(app).get(`/api/v1/daily-activities/${shiftDay(today, -2)}`)).expect(200)).body;
    expect(past).toHaveLength(1);
    expect(past[0].virtual).toBeUndefined();
    const older = (await b.auth(request(app).get(`/api/v1/daily-activities/${shiftDay(today, -6)}`)).expect(200)).body;
    expect(older).toHaveLength(0);
  });

  it('hides other users\' activities', async () => {
    await b.auth(request(app).get(`/api/v1/activities/${walkId}@${today}`)).expect(404);
    await b.auth(request(app).get(`/api/v1/routines/${walkId}`)).expect(404);
  });
});

describe('expenses', () => {
  it('creates idempotently and reports by period', async () => {
    const body = { title: 'Groceries', amount: 1200, category: 'food', paymentMethod: 'UPI', clientId: 'offline-1' };
    const first = await a.auth(request(app).post('/api/v1/expenses')).send(body).expect(201);
    const second = await a.auth(request(app).post('/api/v1/expenses')).send(body).expect(200);
    expect(second.body.id).toBe(first.body.id);
    expect(first.body.icon).toBe('restaurant');
    expect(first.body.day).toBe(today);
    await a.auth(request(app).post('/api/v1/expenses')).send({ title: 'Cab', amount: 300, category: 'travel' }).expect(201);

    const report = (await a.auth(request(app).get('/api/v1/expenses/reports?period=week')).expect(200)).body;
    expect(report.total).toBe(1500);
    expect(report.categories[0].key).toBe('food');
    expect(report.daily).toHaveLength(7);

    const month = (await a.auth(request(app).get('/api/v1/expenses/reports?period=month')).expect(200)).body;
    expect(month.budget.limit).toBe(40000);
  });

  it('alerts once when the budget threshold is crossed', async () => {
    await b.auth(request(app).patch('/api/v1/settings')).send({ monthlyBudget: 1000 }).expect(200);
    await b.auth(request(app).post('/api/v1/expenses')).send({ title: 'Shoes', amount: 800, category: 'shopping' }).expect(201);
    await b.auth(request(app).post('/api/v1/expenses')).send({ title: 'Socks', amount: 10, category: 'shopping' }).expect(201);
    const items = (await b.auth(request(app).get('/api/v1/notifications'))).body.items;
    expect(items.filter((n: { category: string }) => n.category === 'Budget Alert')).toHaveLength(1);
  });

  it('links an expense to a generated activity by saving it first', async () => {
    const routine = (await a.auth(request(app).post('/api/v1/routines')).send({ title: 'Tea' }).expect(201)).body;
    const exp = (
      await a.auth(request(app).post('/api/v1/expenses')).send({ title: 'Chai', amount: 20, category: 'food', activityId: `${routine.id}@${today}` }).expect(201)
    ).body;
    expect(exp.activityId).toMatch(/^[a-f\d]{24}$/);
    const linked = (await a.auth(request(app).get(`/api/v1/expenses?activityId=${exp.activityId}`))).body;
    expect(linked).toHaveLength(1);
  });

  it('keeps expenses private', async () => {
    const list = (await a.auth(request(app).get('/api/v1/expenses'))).body;
    await b.auth(request(app).get(`/api/v1/expenses/${list[0].id}`)).expect(404);
    await b.auth(request(app).delete(`/api/v1/expenses/${list[0].id}`)).expect(404);
  });
});

describe('mood, journal and meals', () => {
  it('keeps one mood per day', async () => {
    await a.auth(request(app).put(`/api/v1/moods/${today}`)).send({ mood: 'good', emotions: ['Calm'] }).expect(200);
    await a.auth(request(app).put(`/api/v1/moods/${today}`)).send({ mood: 'great' }).expect(200);
    const history = (await a.auth(request(app).get('/api/v1/moods/history')).expect(200)).body;
    expect(history.moods).toHaveLength(1);
    expect(history.moods[0].mood).toBe('great');
    expect(history.averageScore).toBe(5);
  });

  it('journal CRUD with search', async () => {
    const entry = (await a.auth(request(app).post('/api/v1/journal')).send({ title: 'Nice day', grateful: 'Family' }).expect(201)).body;
    await a.auth(request(app).patch(`/api/v1/journal/${entry.id}`)).send({ draft: true }).expect(200);
    const found = (await a.auth(request(app).get('/api/v1/journal?q=family'))).body;
    expect(found).toHaveLength(1);
    expect(found[0].draft).toBe(true);
    await b.auth(request(app).get(`/api/v1/journal/${entry.id}`)).expect(404);
  });

  it('meals CRUD', async () => {
    const meal = (await a.auth(request(app).post('/api/v1/meals')).send({ title: 'Poha', meal: 'Breakfast', time: '8:15 AM' }).expect(201)).body;
    expect(meal.date).toBe(today);
    await a.auth(request(app).patch(`/api/v1/meals/${meal.id}`)).send({ rating: 'Light' }).expect(200);
    await a.auth(request(app).patch(`/api/v1/meals/${meal.id}`)).send({ rating: 'Huge' }).expect(400);
    await a.auth(request(app).delete(`/api/v1/meals/${meal.id}`)).expect(204);
  });
});

describe('review, insights and assistant', () => {
  it('saves a daily review and an AI summary separately', async () => {
    await a.auth(request(app).put(`/api/v1/daily-review/${today}`)).send({ wentWell: 'Ate well' }).expect(200);
    const ai = (await a.auth(request(app).post(`/api/v1/daily-review/${today}/ai-summary`)).expect(200)).body;
    expect(ai.wentWell).toBe('Ate well');
    expect(ai.aiSummary).toContain('activities');
    const review = (await a.auth(request(app).get(`/api/v1/daily-review/${today}`)).expect(200)).body;
    expect(review.summary.spent).toBe(1520);
    expect(review.mood.mood).toBe('great');
  });

  it('answers from saved records', async () => {
    const prompts = (await a.auth(request(app).get('/api/v1/ai/prompts'))).body;
    expect(prompts).toHaveLength(6);
    const spend = (await a.auth(request(app).post('/api/v1/ai/ask')).send({ question: 'How much money did I spend?' }).expect(200)).body;
    expect(spend.answer).toContain('₹1,520');
    await a.auth(request(app).post('/api/v1/ai/ask')).send({ prompt: 'plan' }).expect(200);
    const convo = (await a.auth(request(app).get('/api/v1/ai/conversation'))).body;
    expect(convo).toHaveLength(4);
    const plan = (await a.auth(request(app).get('/api/v1/ai/tomorrow-plan'))).body;
    expect(plan.unfinished.length).toBeGreaterThan(0);
    const moved = (await a.auth(request(app).post('/api/v1/ai/carry-over')).send({ activityId: plan.unfinished[0].id }).expect(201)).body;
    expect(moved.date).toBe(tomorrow);
  });

  it('serves calendar, day, weekly and monthly views', async () => {
    const month = today.slice(0, 7);
    const cal = (await a.auth(request(app).get(`/api/v1/calendar/${month}`)).expect(200)).body;
    const todayCell = cal.days.find((d: { date: string }) => d.date === today);
    expect(todayCell.spent).toBe(1520);
    expect(todayCell.mood).toBe('great');

    const day = (await a.auth(request(app).get(`/api/v1/days/${today}`)).expect(200)).body;
    expect(day.expenses).toHaveLength(3);
    expect(day.review.wentWell).toBe('Ate well');

    const weekly = (await a.auth(request(app).get('/api/v1/insights/weekly')).expect(200)).body;
    expect(weekly.days).toHaveLength(7);

    const report = (await a.auth(request(app).get(`/api/v1/reports/monthly/${month}`)).expect(200)).body;
    expect(report.expenses.spent).toBe(1520);
    expect(report.shareText).toContain('Steadily Monthly Report');
  });
});

describe('reminders job', () => {
  it('sends one reminder per activity inside the lead window', async () => {
    const r = await signUp('r@example.com');
    await r.auth(request(app).post('/api/v1/routines')).send({ title: 'Yoga', startTime: '10:00' }).expect(201);
    const user = (await UserModel.findById(r.id))!;
    const at = new Date(`${today}T09:50:00Z`);
    await remindUser(user, at);
    await remindUser(user, new Date(`${today}T09:55:00Z`));
    await remindUser(user, new Date(`${today}T08:00:00Z`));
    const items = (await r.auth(request(app).get('/api/v1/notifications'))).body.items;
    expect(items.filter((n: { category: string }) => n.category === 'Activity Reminder')).toHaveLength(1);

    await remindUser(user, new Date(`${today}T21:05:00Z`));
    await remindUser(user, new Date(`${today}T21:10:00Z`));
    const after = (await r.auth(request(app).get('/api/v1/notifications'))).body;
    expect(after.items.filter((n: { category: string }) => n.category === 'Daily Review')).toHaveLength(1);

    await r.auth(request(app).post('/api/v1/notifications/read-all')).expect(204);
    expect((await r.auth(request(app).get('/api/v1/notifications'))).body.unread).toBe(0);
  });
});

describe('uploads', () => {
  const png = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
    'base64',
  );

  it('stores images privately', async () => {
    const res = await a.auth(request(app).post('/api/v1/uploads')).attach('file', png, { filename: 'x.png', contentType: 'image/png' }).expect(201);
    await a.auth(request(app).get(`/api/v1${res.body.url}`)).expect(200);
    await b.auth(request(app).get(`/api/v1${res.body.url}`)).expect(404);
    await a.auth(request(app).post('/api/v1/uploads')).attach('file', Buffer.from('hi'), { filename: 'x.txt', contentType: 'text/plain' }).expect(400);
  });
});

describe('account deletion', () => {
  it('removes the user and their data', async () => {
    const d = await signUp('d@example.com');
    await d.auth(request(app).post('/api/v1/expenses')).send({ title: 'X', amount: 1, category: 'other' }).expect(201);
    await d.auth(request(app).delete('/api/v1/users/me')).send({ password: 'wrong' }).expect(400);
    await d.auth(request(app).delete('/api/v1/users/me')).send({ password: 'password123' }).expect(204);
    await d.auth(request(app).get('/api/v1/users/me')).expect(401);
    expect(await mongoose.connection.collection('expenses').countDocuments({ userId: new mongoose.Types.ObjectId(d.id) })).toBe(0);
  });
});

describe('sync and app patches', () => {
  it('loads every screen dataset in one call', async () => {
    const s = await signUp('sync@example.com');
    await s.auth(request(app).post('/api/v1/routines')).send({ title: 'Read' }).expect(201);
    await s.auth(request(app).post('/api/v1/expenses')).send({ title: 'Tea', amount: 20, category: 'food' }).expect(201);
    await s.auth(request(app).put(`/api/v1/moods/${today}`)).send({ mood: 'good' }).expect(200);
    const res = (await s.auth(request(app).get('/api/v1/sync')).expect(200)).body;
    expect(res.user.email).toBe('sync@example.com');
    expect(res.routines.map((r: { title: string }) => r.title)).toEqual(['Read']);
    expect(res.expenses).toHaveLength(1);
    expect(res.moods[0].mood).toBe('good');
    expect(res.notifications.unread).toBe(1);
    for (const key of ['activities', 'journal', 'meals', 'reviews']) expect(res[key]).toEqual([]);
  });

  it('moves a one-time activity but not a routine instance', async () => {
    const one = (await a.auth(request(app).post('/api/v1/activities')).send({ title: 'Call', date: today }).expect(201)).body;
    const moved = (await a.auth(request(app).patch(`/api/v1/activities/${one.id}`)).send({ date: tomorrow }).expect(200)).body;
    expect(moved.date).toBe(tomorrow);
    const routine = (await a.auth(request(app).post('/api/v1/routines')).send({ title: 'Stretch' }).expect(201)).body;
    const inst = (await a.auth(request(app).patch(`/api/v1/activities/${routine.id}@${today}`)).send({ date: tomorrow }).expect(200)).body;
    expect(inst.date).toBe(today);
  });

  it('saves and clears an AI summary on the daily review', async () => {
    const saved = (await a.auth(request(app).put(`/api/v1/daily-review/${today}`)).send({ aiSummary: 'Good day' }).expect(200)).body;
    expect(saved.aiSummary).toBe('Good day');
    expect(saved.aiSummaryAt).toBeTruthy();
    const cleared = (await a.auth(request(app).put(`/api/v1/daily-review/${today}`)).send({ aiSummary: null, wentWell: 'Walked' }).expect(200)).body;
    expect(cleared.aiSummary).toBeUndefined();
    expect(cleared.wentWell).toBe('Walked');
  });
});
