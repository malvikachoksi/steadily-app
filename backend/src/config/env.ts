try {
  process.loadEnvFile();
} catch {
  // .env is optional; real deployments inject variables directly
}

const nodeEnv = process.env.NODE_ENV ?? 'development';

function jwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (secret) return secret;
  if (nodeEnv === 'production') throw new Error('JWT_SECRET must be set in production');
  return 'dev-only-insecure-secret';
}

export const env = {
  nodeEnv,
  port: Number(process.env.PORT ?? 4000),
  mongoUri: process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017/tickora',
  jwtSecret: jwtSecret(),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '30d',
  corsOrigins: (process.env.CORS_ORIGINS ?? '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean),
  uploadDir: process.env.UPLOAD_DIR ?? 'uploads',
  jobsEnabled: process.env.JOBS_ENABLED !== 'false',
  cronSecret: process.env.CRON_SECRET ?? '',
};
