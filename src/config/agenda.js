import Agenda from 'agenda';
import pino from 'pino';
import { env } from './env.js';

let agenda;
const logger = pino();

export async function initAgenda() {
  if (agenda) return agenda;
  agenda = new Agenda({ db: { address: env.MONGO_URI, collection: 'jobs', options: { dbName: env.MONGO_DB } } });

  // Jobs definitions
  (await import('../../jobs/assessment.regrade.js')).default(agenda);
  (await import('../../jobs/webhook.deliver.js')).default(agenda);
  (await import('../../jobs/analytics.rollup.js')).default(agenda);

  agenda.on('ready', () => logger.info('Agenda ready'));
  await agenda.start();
  return agenda;
}

export function getAgenda() {
  if (!agenda) throw new Error('Agenda not initialized');
  return agenda;
}

