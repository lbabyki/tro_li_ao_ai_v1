import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler, parsePagination } from '../../shared/utils.js';
import Subject from './Subject.js';

const router = Router();

router.get('/', asyncHandler(async (req, res) => {
  const { page, pageSize, skip, limit } = parsePagination(req.query);
  const q = (req.query.q || '').toString().trim();
  const filter = { tenantId: req.user.tenantId };
  if (q) Object.assign(filter, { name: { $regex: q, $options: 'i' } });
  const [data, total] = await Promise.all([
    Subject.find(filter).skip(skip).limit(limit).sort({ createdAt: -1 }),
    Subject.countDocuments(filter)
  ]);
  res.json({ data, page, pageSize, total });
}));

router.post('/', asyncHandler(async (req, res) => {
  const Body = z.object({ name: z.string().min(1), description: z.string().optional(), accessLevel: z.enum(['free', 'premium']).optional() });
  const parsed = Body.parse(req.body);
  const created = await Subject.create({ ...parsed, tenantId: req.user.tenantId });
  res.status(201).json(created);
}));

export default router;

