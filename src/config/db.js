import mongoose from 'mongoose';
import pino from 'pino';
import { env } from './env.js';

const logger = pino();

export async function connectMongo() {
  if (mongoose.connection.readyState === 1) return;
  mongoose.set('strictQuery', true);
  await mongoose.connect(env.MONGO_URI, { dbName: env.MONGO_DB });
  logger.info('Connected to MongoDB');

  // TTL Indexes safety: ensure indexes on startup (simple)
  await Promise.allSettled(
    Object.values(mongoose.models).map((m) => m.syncIndexes?.() || Promise.resolve())
  );
}

