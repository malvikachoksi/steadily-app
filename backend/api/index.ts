import { createApp } from '../src/app.js';
import { connectDb } from '../src/config/db.js';

const app = createApp();
let ready: Promise<void> | undefined;

// Warm instances reuse the connection; a failed connect is retried on the next request
export default async function handler(req: Parameters<typeof app>[0], res: Parameters<typeof app>[1]) {
  ready ??= connectDb().catch((err) => {
    ready = undefined;
    throw err;
  });
  await ready;
  app(req, res);
}
