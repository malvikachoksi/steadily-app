import type { Tone } from '../../common/constants.js';
import { UserModel, type UserDoc } from '../users/user.model.js';
import { NotificationModel } from './notification.model.js';

type NotifyInput = {
  category: string;
  message: string;
  icon?: string;
  tone?: Tone;
  link?: string;
  dedupeKey?: string;
  push?: boolean;
};

// Returns null when a notification with the same dedupeKey already exists
export async function notify(user: UserDoc, input: NotifyInput) {
  const { push, ...data } = input;
  try {
    const doc = await NotificationModel.create({ ...data, userId: user._id });
    if (push && user.pushTokens.length) await sendPush(user, data.category, data.message, data.link);
    return doc;
  } catch (err) {
    if ((err as { code?: number }).code === 11000) return null;
    throw err;
  }
}

const EXPO_PUSH_URL = 'https://exp.host/--/api/v2/push/send';

async function sendPush(user: UserDoc, title: string, body: string, link?: string) {
  try {
    const res = await fetch(EXPO_PUSH_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(
        user.pushTokens.map((to) => ({ to, title, body, sound: 'default', data: link ? { link } : {} })),
      ),
    });
    const json = (await res.json()) as { data?: { status: string; details?: { error?: string } }[] };
    const dead = user.pushTokens.filter(
      (_t, i) => json.data?.[i]?.details?.error === 'DeviceNotRegistered',
    );
    if (dead.length) await UserModel.updateOne({ _id: user._id }, { $pullAll: { pushTokens: dead } });
  } catch (err) {
    // Push is best-effort; the in-app notification is already saved
    console.warn('Push delivery failed', err);
  }
}
