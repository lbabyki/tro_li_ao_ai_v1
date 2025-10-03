import 'dotenv/config';
import { connectMongo } from './config/db.js';
import { initAgenda } from './config/agenda.js';

const start = async () => {
  await connectMongo();
  await initAgenda();
  // keep process alive
  // eslint-disable-next-line no-console
  console.log('Agenda worker started');
};

start().catch((e) => { console.error(e); process.exit(1); });

