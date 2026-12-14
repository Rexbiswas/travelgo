import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  APP_URL: z.string().url().optional().or(z.literal('')),
  MONGODB_URI: z.string().optional().default(''),
  LOG_LEVEL: z
    .enum(['trace', 'debug', 'info', 'warn', 'error', 'fatal', 'silent'])
    .default('info'),
});

let cachedEnv = null;

/**
 * Validates and returns server-side environment configuration.
 * Never exposes server secrets to client bundles.
 */
export function getEnv() {
  if (cachedEnv) return cachedEnv;

  const parsed = envSchema.safeParse({
    NODE_ENV: process.env.NODE_ENV,
    APP_URL: process.env.APP_URL,
    MONGODB_URI: process.env.MONGODB_URI,
    LOG_LEVEL: process.env.LOG_LEVEL,
  });

  if (!parsed.success) {
    throw new Error(
      `Invalid environment configuration: ${parsed.error.issues
        .map((i) => `${i.path.join('.')}: ${i.message}`)
        .join(', ')}`
    );
  }

  cachedEnv = parsed.data;
  return cachedEnv;
}

export function isDatabaseConfigured() {
  const { MONGODB_URI } = getEnv();
  return Boolean(MONGODB_URI && MONGODB_URI.trim().length > 0);
}

export function requireDatabaseUri() {
  const { MONGODB_URI } = getEnv();
  if (!MONGODB_URI || !MONGODB_URI.trim()) {
    throw new Error(
      'MONGODB_URI is not configured. Set MONGODB_URI in your server environment variables.'
    );
  }
  return MONGODB_URI.trim();
}
