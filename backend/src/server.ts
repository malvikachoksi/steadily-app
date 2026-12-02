import { createApp } from './app.js';
import { connectDb, disconnectDb } from './config/db.js';
import { env } from './config/env.js';
import { startJobs } from './jobs/index.js';

await connectDb();
const server = createApp().listen(env.port, () => {
  console.log(`Steadily API listening on :${env.port}`);
});
const stopJobs = env.jobsEnabled ? startJobs() : () => {};

async function shutdown() {
  stopJobs();
  server.close();
  await disconnectDb();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
