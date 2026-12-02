import bcrypt from 'bcryptjs';

import { shiftDay, todayIn } from '../common/utils/date.js';
import { connectDb, disconnectDb } from '../config/db.js';
import { env } from '../config/env.js';
import { ensureHistory } from '../modules/activities/activities.service.js';
import { ActivityModel } from '../modules/activities/activity.model.js';
import { AiMessageModel } from '../modules/ai-assistant/ai-message.model.js';
import { DailyReviewModel } from '../modules/daily-review/daily-review.model.js';
import { ExpenseModel } from '../modules/expenses/expense.model.js';
import { JournalModel } from '../modules/journal/journal.model.js';
import { MealModel } from '../modules/meals/meal.model.js';
import { MoodModel } from '../modules/moods/mood.model.js';
import { NotificationModel } from '../modules/notifications/notification.model.js';
import { RoutineModel } from '../modules/routines/routine.model.js';
import { UserModel } from '../modules/users/user.model.js';

if (env.nodeEnv === 'production') throw new Error('Refusing to seed demo data in production');

const email = process.env.DEMO_EMAIL;
const password = process.env.DEMO_PASSWORD;
if (!email || !password) throw new Error('Set DEMO_EMAIL and DEMO_PASSWORD in .env (see .env.example)');

const TZ = 'Asia/Kolkata';
const HISTORY_DAYS = 21;
const EVERY = [0, 1, 2, 3, 4, 5, 6];

const ROUTINES = [
  ['Wake up', 'Health', 'wb-sunny', 'primary', '07:00', '08:00', 'Start the day slowly'],
  ['Morning yoga', 'Health', 'self-improvement', 'secondary', '07:15', '07:45', 'Twenty minutes on the mat'],
  ['Breakfast', 'Meals', 'free-breakfast', 'tertiary', '09:00', undefined, 'A proper sit-down meal'],
  ['Detox water', 'Health', 'water-drop', 'primary', '10:00', '13:00', 'Finish the full bottle'],
  ['Deep work', 'Work', 'laptop-mac', 'secondary', '10:30', '12:30', 'Phone on silent'],
  ['Lunch', 'Meals', 'lunch-dining', 'tertiary', '13:00', '14:00', 'Home-cooked if possible'],
  ['Tea time', 'Meals', 'local-cafe', 'secondary', '16:00', undefined, 'Short break from screens'],
  ['Evening walk', 'Health', 'directions-walk', 'primary', '18:30', '19:00', '30 minutes around the park'],
  ['Dinner', 'Meals', 'dinner-dining', 'tertiary', '20:00', undefined, 'Dinner with family'],
  ['Family time', 'Family', 'family-restroom', 'primary', '21:00', '22:00', 'No phones'],
  ['Read 10 pages', 'Personal', 'menu-book', 'secondary', '22:15', undefined, 'Before bed'],
] as const;

const EXPENSES = [
  [0, 9, 'Breakfast', 80, 'food', 'free-breakfast', 'Cash'],
  [0, 13, 'Lunch', 150, 'food', 'lunch-dining', 'UPI'],
  [0, 11, 'Notebook & pens', 240, 'shopping', 'shopping-bag', 'UPI'],
  [1, 19, 'BigBasket groceries', 1840, 'food', 'shopping-basket', 'UPI'],
  [1, 11, 'Apollo Pharmacy', 465, 'health', 'local-pharmacy', 'Card'],
  [2, 10, 'Electricity bill', 2310, 'bills', 'electric-bolt', 'Net Banking'],
  [2, 8, 'Metro card recharge', 500, 'travel', 'train', 'UPI'],
  [3, 21, 'Dinner out', 612, 'food', 'restaurant', 'Card'],
  [4, 16, 'New running shoes', 2499, 'shopping', 'shopping-bag', 'Card'],
  [5, 7, 'Yoga class pack', 1200, 'health', 'fitness-center', 'UPI'],
  [6, 18, 'Petrol', 1500, 'travel', 'local-gas-station', 'Card'],
  [7, 9, 'Broadband', 999, 'bills', 'wifi', 'Net Banking'],
  [8, 10, 'Coffee with Anu', 280, 'food', 'local-cafe', 'UPI'],
  [9, 19, 'Movie tickets', 640, 'entertainment', 'movie', 'Card'],
  [11, 12, 'Birthday gift', 950, 'other', 'card-giftcard', 'Wallet'],
  [12, 17, 'Vegetables', 320, 'food', 'shopping-basket', 'Cash'],
  [13, 20, 'Cab home', 420, 'travel', 'local-taxi', 'UPI'],
] as const;

const MOODS = ['great', 'good', 'good', 'okay', 'good', 'great', 'low', 'good', 'okay', 'good', 'great', 'good', 'okay', 'good'] as const;
const EMOTIONS = [['Calm', 'Productive'], ['Happy'], ['Motivated'], ['Tired'], ['Relaxed', 'Calm'], ['Happy', 'Productive'], ['Stressed'], ['Calm'], ['Tired', 'Calm'], ['Motivated'], ['Happy', 'Relaxed'], ['Productive'], ['Anxious'], ['Calm']];
const MISSED_REASONS = ['busy', 'unwell', 'forgot', 'time', 'unexpected'];

const localTime = (day: string, clock: string) => new Date(`${day}T${clock}:00+05:30`);

async function removeExisting() {
  const existing = await UserModel.findOne({ email: email!.toLowerCase() });
  if (!existing) return;
  const userId = existing._id;
  await Promise.all(
    [ActivityModel, AiMessageModel, DailyReviewModel, ExpenseModel, JournalModel, MealModel, MoodModel, NotificationModel, RoutineModel].map(
      (model) => (model as typeof ActivityModel).deleteMany({ userId }),
    ),
  );
  await UserModel.deleteOne({ _id: userId });
}

await connectDb();
await removeExisting();

const today = todayIn(TZ);
const user = await UserModel.create({
  name: 'Priya Sharma',
  email,
  username: 'priya',
  passwordHash: await bcrypt.hash(password, 12),
  timezone: TZ,
  settings: { monthlyBudget: 30000 },
  // Lets ensureHistory freeze the past three weeks into records
  materializedThrough: shiftDay(today, -(HISTORY_DAYS + 1)),
});
const userId = user._id;

const routines = await RoutineModel.insertMany(
  ROUTINES.map(([title, category, icon, tone, startTime, endTime, description], position) => ({
    userId, title, category, icon, tone, startTime, endTime, description, days: EVERY, position,
    createdAt: new Date(Date.now() - HISTORY_DAYS * 864e5),
  })),
);
await ensureHistory(user);

const past = await ActivityModel.find({ userId, date: { $lt: today } }).sort({ date: 1, startTime: 1 });
await ActivityModel.bulkWrite(
  past.map((a, i) => {
    const roll = ((i + 1) * 37) % 100;
    const update =
      roll < 9 || (a.title === 'Evening walk' && roll < 30)
        ? { status: 'missed', missedReason: MISSED_REASONS[i % MISSED_REASONS.length] }
        : roll < 12
          ? { status: 'skipped' }
          : { status: 'completed', completedAt: localTime(a.date, a.startTime ?? '21:00') };
    return { updateOne: { filter: { _id: a._id }, update: { $set: update } } };
  }),
);

const doneToday: Record<string, string | undefined> = {
  'Wake up': 'Up before the alarm today',
  'Morning yoga': undefined,
  Breakfast: 'Poha and chai',
  'Detox water': undefined,
  'Deep work': 'Finished the report draft',
  Lunch: undefined,
};
await ActivityModel.insertMany([
  ...routines
    .filter((r) => r.title in doneToday)
    .map((r) => ({
      userId, routineId: r._id, date: today, title: r.title, description: r.description, category: r.category,
      startTime: r.startTime, endTime: r.endTime, icon: r.icon, tone: r.tone,
      status: 'completed', completedAt: localTime(today, r.startTime!), notes: doneToday[r.title],
    })),
  { userId, date: today, title: 'Dentist appointment', category: 'Health', icon: 'medical-services', tone: 'secondary', startTime: '17:30', description: 'Dr. Mehta, Indiranagar' },
]);

await ExpenseModel.insertMany(
  EXPENSES.map(([ago, hour, title, amount, category, icon, paymentMethod]) => {
    const date = localTime(shiftDay(today, -ago), `${String(hour).padStart(2, '0')}:15`);
    return { userId, title, amount, category, icon, paymentMethod, currency: 'INR', date, day: todayIn(TZ, date) };
  }),
);

await MoodModel.insertMany(
  MOODS.map((mood, d) => ({
    userId, date: shiftDay(today, -d), mood, emotions: EMOTIONS[d],
    description: d === 0 ? 'Focused morning, calm evening walk planned.' : '',
  })),
);

await JournalModel.insertMany(
  [
    [0, 'A steady, focused day', 'Finished the report draft before lunch and still had energy for the evening.', 'Getting the hardest task done first.', 'Small blocks of deep work beat one long push.', 'Start winding down screens by 10.', 'Mum’s phone call and good chai.'],
    [1, 'Groceries and a slow evening', 'Stocked the kitchen for the week and cooked dinner at home.', 'Trying a new dal recipe.', 'Planning meals saves money.', 'Walk even when it’s late.', 'A quiet Sunday.'],
    [3, 'Busy but okay', 'Back-to-back calls, missed the walk.', 'Helped a teammate unblock.', 'Protect the evening walk slot.', 'Say no to late meetings.', 'Friends checking in.'],
  ].map(([ago, title, happened, best, learned, better, grateful]) => {
    const day = shiftDay(today, -(ago as number));
    return { userId, date: localTime(day, '22:00'), day, title, happened, best, learned, better, grateful };
  }),
);

await MealModel.insertMany([
  { userId, date: today, meal: 'Breakfast', title: 'Poha and chai', time: '9:05 AM', rating: 'Good' },
  { userId, date: today, meal: 'Lunch', title: 'Dal, rice and salad', time: '1:15 PM', rating: 'Good' },
  { userId, date: today, meal: 'Snack', title: 'Fruit bowl', time: '4:10 PM', rating: 'Light' },
]);

await DailyReviewModel.create({ userId, date: shiftDay(today, -1), wentWell: 'Cooked at home and kept the routine.', improve: 'Sleep earlier.' });

await NotificationModel.insertMany([
  { userId, category: 'Activity Reminder', message: 'Tea time is at 4:00 PM. Take a short break from screens.', icon: 'local-cafe', tone: 'primary' },
  { userId, category: 'Expense Logged', message: 'Lunch – ₹150 added.', icon: 'shopping-basket', tone: 'secondary', read: true },
]);

console.log(`Demo account ready: ${email} (${await ActivityModel.countDocuments({ userId })} activities)`);
await disconnectDb();
