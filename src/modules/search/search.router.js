import { Router } from 'express';
import mongoose from 'mongoose';
import { asyncHandler, parsePagination } from '../../shared/utils.js';
import Module from '../catalog/Module.js';
import Subject from '../catalog/Subject.js';

const router = Router();

router.get('/', asyncHandler(async (req, res) => {
  const { page, pageSize, skip, limit } = parsePagination(req.query);
  const q = (req.query.q || '').toString();
  const type = (req.query.type || 'module').toString();
  const accessLevel = req.query.accessLevel;

  const col = type === 'subject' ? Subject : Module; // extend as needed
  const pipeline = [
    { $match: { tenantId: req.user.tenantId, ...(accessLevel ? { accessLevel } : {}) } },
  ];
  if (q) {
    pipeline.unshift({ $search: { index: 'default', text: { query: q, path: { wildcard: '*' } } } });
  }
  pipeline.push({ $sort: { createdAt: -1 } }, { $skip: skip }, { $limit: limit });

  // Try Atlas Search, fallback to regex if not available
  let data;
  try {
    data = await col.aggregate(pipeline);
  } catch {
    const filter = { tenantId: req.user.tenantId };
    if (q) filter.$or = [{ title: { $regex: q, $options: 'i' } }, { name: { $regex: q, $options: 'i' } }];
    if (accessLevel) filter.accessLevel = accessLevel;
    data = await col.find(filter).skip(skip).limit(limit);
  }
  const total = await col.countDocuments({ tenantId: req.user.tenantId });
  res.json({ data, page, pageSize, total });
}));

export default router;

