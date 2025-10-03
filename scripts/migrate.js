import 'dotenv/config';
import { connectMongo } from '../src/config/db.js';
import mongoose from 'mongoose';

await connectMongo();
// Placeholder for running ensureIndexes synchronously
await Promise.allSettled(Object.values(mongoose.models).map((m) => m.syncIndexes?.() || Promise.resolve()));
// eslint-disable-next-line no-console
console.log('Migrations (indexes) completed');
process.exit(0);

