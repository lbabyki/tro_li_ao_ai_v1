import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler, parsePagination } from '../../shared/utils.js';
import Module from './Module.js';

const router = Router();

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { page, pageSize, skip, limit } = parsePagination(req.query);
    const filter = { tenantId: req.user.tenantId };
    if (req.query.accessLevel) filter.accessLevel = req.query.accessLevel;
    if (req.query.q) filter.title = { $regex: String(req.query.q), $options: 'i' };
    const [data, total] = await Promise.all([
      Module.find(filter).skip(skip).limit(limit).sort({ createdAt: -1 }),
      Module.countDocuments(filter),
    ]);
    res.json({ data, page, pageSize, total });
  }),
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const data = await Module.findOne({ _id: req.params.id, tenantId: req.user.tenantId });
    if (!data)
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Module not found' } });
    res.json(data);
  }),
);

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const Body = z.object({
      title: z.string().min(1),
      accessLevel: z.enum(['free', 'premium']).optional(),
      content: z.record(z.any()).optional(),
    });
    const parsed = Body.parse(req.body);
    const created = await Module.create({
      tenantId: req.user.tenantId,
      title: parsed.title,
      accessLevel: parsed.accessLevel || 'free',
      versions: [{ version: 1, status: 'draft', content: parsed.content || {} }],
    });
    res.status(201).json(created);
  }),
);

router.patch(
  '/:id',
  asyncHandler(async (req, res) => {
    const Body = z.object({
      content: z.record(z.any()).optional(),
      accessLevel: z.enum(['free', 'premium']).optional(),
    });
    const parsed = Body.parse(req.body);
    const doc = await Module.findOne({ _id: req.params.id, tenantId: req.user.tenantId });
    if (!doc)
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Module not found' } });
    if (parsed.content) {
      const next = (doc.versions.at(-1)?.version || 0) + 1;
      doc.versions.push({ version: next, status: 'draft', content: parsed.content });
    }
    if (parsed.accessLevel) doc.accessLevel = parsed.accessLevel;
    await doc.save();
    res.json(doc);
  }),
);

router.post(
  '/:id/publish',
  asyncHandler(async (req, res) => {
    const doc = await Module.findOne({ _id: req.params.id, tenantId: req.user.tenantId });
    if (!doc)
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Module not found' } });
    const latest = doc.versions.at(-1);
    if (!latest)
      return res
        .status(400)
        .json({ error: { code: 'INVALID_STATE', message: 'No version to publish' } });
    latest.status = 'published';
    doc.publishedVersion = latest.version;
    await doc.save();
    res.json(doc);
  }),
);

router.post(
  '/:id/unpublish',
  asyncHandler(async (req, res) => {
    const doc = await Module.findOne({ _id: req.params.id, tenantId: req.user.tenantId });
    if (!doc)
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Module not found' } });
    doc.publishedVersion = null;
    await doc.save();
    res.json(doc);
  }),
);

export default router;
