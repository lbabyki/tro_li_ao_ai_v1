import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import pino from 'pino';
import pinoHttp from 'pino-http';
import { z } from 'zod';
import { connectMongo } from './config/db.js';
import { corsOptions } from './config/env.js';
import { errorHandler } from './middlewares/errorHandler.js';
import { authFirebase } from './middlewares/authFirebase.js';
import subjectsRouter from './modules/catalog/subjects.router.js';
import modulesRouter from './modules/catalog/modules.router.js';
import assessmentsRouter from './modules/assessment/assessments.router.js';
import mediaRouter from './modules/media/media.router.js';
import searchRouter from './modules/search/search.router.js';
import meRouter from './modules/auth/me.router.js';
import authRouter from './modules/auth/auth.router.js';
import { initAgenda } from './config/agenda.js';
import { testGCSConnection } from './config/gcs.js';
const app = express();
const logger = pino({ level: process.env.LOG_LEVEL || 'info' });
app.use(pinoHttp({ logger }));
app.use(helmet());
app.use(cors(corsOptions));
app.use(express.json({ limit: '2mb' }));

app.get('/health', (_req, res) => {
  res.json({ ok: true });
});

// Public auth routes
app.use('/v1/auth', authRouter);

// Authenticated routes below (example)
app.use('/v1/me', authFirebase, meRouter);

// Feature routers (apply auth inside as needed)
app.use('/v1/subjects', authFirebase, subjectsRouter);
app.use('/v1/modules', authFirebase, modulesRouter);
app.use('/v1/assessments', authFirebase, assessmentsRouter);
app.use('/v1/media', authFirebase, mediaRouter);
app.use('/v1/search', authFirebase, searchRouter);

// Swagger UI from docs/openapi.yaml
import swaggerUi from 'swagger-ui-express';
import fs from 'node:fs';
import path from 'node:path';
import YAML from 'yaml';
const openapiPath = path.join(process.cwd(), 'docs', 'openapi.yaml');
if (fs.existsSync(openapiPath)) {
  const openapiDoc = YAML.parse(fs.readFileSync(openapiPath, 'utf8'));
  app.use('/docs', swaggerUi.serve, swaggerUi.setup(openapiDoc));
}

app.use(errorHandler);

const port = Number(process.env.PORT || 3000);
const start = async () => {
  await connectMongo();
  await initAgenda();
  app.listen(port, async () => {
    logger.info({ port }, 'Server started');
    await testGCSConnection();
  });
};

// Start only when not required by tests
if (process.env.JEST_WORKER_ID === undefined) {
  start().catch((err) => {
    logger.error({ err }, 'Failed to start');
    process.exit(1);
  });
}

export default app;
