import 'dotenv/config';
import { connectMongo } from '../src/config/db.js';
import Subject from '../src/modules/catalog/Subject.js';

await connectMongo();
const tenantId = 'default';
await Subject.updateOne({ tenantId, name: 'Mathematics' }, { $setOnInsert: { description: 'Math subject', accessLevel: 'free' } }, { upsert: true });
// eslint-disable-next-line no-console
console.log('Seeded subjects');
process.exit(0);

