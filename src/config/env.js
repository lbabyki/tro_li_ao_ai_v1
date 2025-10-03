import { z } from 'zod';

const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.string().optional(),
  MONGO_URI: z.string(),
  MONGO_DB: z.string(),
  CORS_ORIGINS: z.string().default('*'),
  FIREBASE_PROJECT_ID: z.string(),
  FIREBASE_CLIENT_EMAIL: z.string(),
  FIREBASE_PRIVATE_KEY: z.string(),
  FIREBASE_WEB_API_KEY: z.string().optional(),
  GCP_PROJECT: z.string().optional(),
  GOOGLE_APPLICATION_CREDENTIALS: z.string().optional(),
  GCS_BUCKET: z.string().optional(),
  STRIPE_SECRET: z.string().optional(),
  GEMINI_MODEL: z.string().default('gemini-1.5-pro'),
  GEMINI_LOCATION: z.string().default('asia-southeast1')
});

const parsed = EnvSchema.safeParse(process.env);
if (!parsed.success) {
  // eslint-disable-next-line no-console
  console.error('Invalid environment:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;

export const corsOptions = {
  origin: (origin, cb) => {
    if (!env.CORS_ORIGINS || env.CORS_ORIGINS === '*') return cb(null, true);
    const whitelist = env.CORS_ORIGINS.split(',').map((s) => s.trim());
    if (!origin || whitelist.includes(origin)) return cb(null, true);
    return cb(new Error('Not allowed by CORS'));
  },
  credentials: true
};
