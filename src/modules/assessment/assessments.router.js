import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../../shared/utils.js';
import AssessmentSession from './AssessmentSession.js';
import { idempotency } from '../../middlewares/idempotency.js';

const router = Router();

// Start session (idempotent by Idempotency-Key)
router.post('/start', idempotency(), asyncHandler(async (req, res) => {
  const Body = z.object({ moduleId: z.string() });
  const { moduleId } = Body.parse(req.body);
  const session = await AssessmentSession.create({
    tenantId: req.user.tenantId,
    studentId: req.user.uid,
    moduleId,
    status: 'started'
  });
  res.status(201).json({ sessionId: session._id, status: session.status });
}));

router.post('/:sessionId/answer', asyncHandler(async (req, res) => {
  const Body = z.object({ qid: z.string(), answer: z.any(), version: z.number().int().nonnegative() });
  const { qid, answer, version } = Body.parse(req.body);
  const s = await AssessmentSession.findOne({ _id: req.params.sessionId, tenantId: req.user.tenantId, studentId: req.user.uid });
  if (!s || s.status !== 'started') return res.status(400).json({ error: { code: 'INVALID_STATE', message: 'Session not started' } });
  if (version !== s.version) return res.status(409).json({ error: { code: 'VERSION_CONFLICT', message: 'Optimistic concurrency conflict' } });
  const idx = s.answers.findIndex((a) => a.qid === qid);
  if (idx >= 0) s.answers[idx] = { qid, answer, updatedAt: new Date() };
  else s.answers.push({ qid, answer, updatedAt: new Date() });
  s.version += 1;
  await s.save();
  res.json({ ok: true, version: s.version });
}));

router.post('/:sessionId/submit', asyncHandler(async (req, res) => {
  const s = await AssessmentSession.findOne({ _id: req.params.sessionId, tenantId: req.user.tenantId, studentId: req.user.uid });
  if (!s || s.status !== 'started') return res.status(400).json({ error: { code: 'INVALID_STATE', message: 'Not submittable' } });
  // Simple local scoring: count answered
  const score = s.answers.length; // placeholder scoring
  s.status = 'graded';
  s.score = score;
  s.result = { score, max: s.answers.length, explanations: [] };
  await s.save();
  res.json({ sessionId: s._id, result: s.result });
}));

router.get('/:sessionId/result', asyncHandler(async (req, res) => {
  const s = await AssessmentSession.findOne({ _id: req.params.sessionId, tenantId: req.user.tenantId, studentId: req.user.uid });
  if (!s || s.status === 'started') return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'No result' } });
  res.json({ sessionId: s._id, result: s.result });
}));

export default router;

