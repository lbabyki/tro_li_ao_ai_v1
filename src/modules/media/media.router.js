import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../../shared/utils.js';
import { getBucket } from '../../config/gcs.js';
import Media from './Media.js';

const router = Router();

router.post('/uploads', asyncHandler(async (req, res) => {
  const Body = z.object({
    objectName: z.string().min(1),
    contentType: z.string().optional(),
    expiresInSec: z.number().int().positive().max(3600).default(900)
  });
  const { objectName, contentType, expiresInSec } = Body.parse(req.body);
  const file = getBucket().file(objectName);
  const [url] = await file.getSignedUrl({
    version: 'v4', action: 'write', expires: Date.now() + expiresInSec * 1000,
    contentType: contentType || 'application/octet-stream'
  });
  res.json({ url, objectName });
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const doc = await Media.findOne({ _id: req.params.id, tenantId: req.user.tenantId });
  if (!doc) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Media not found' } });
  const file = getBucket().file(doc.path);
  const [url] = await file.getSignedUrl({ version: 'v4', action: 'read', expires: Date.now() + 15 * 60 * 1000 });
  res.json({ ...doc.toObject(), signedUrl: url });
}));

router.delete('/:id', asyncHandler(async (req, res) => {
  const doc = await Media.findOne({ _id: req.params.id, tenantId: req.user.tenantId });
  if (!doc) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Media not found' } });
  if (doc.ownerId !== req.user.uid && !(req.user.roles || []).includes('admin')) {
    return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Not owner' } });
  }
  await getBucket().file(doc.path).delete({ ignoreNotFound: true });
  await Media.deleteOne({ _id: doc._id });
  res.json({ ok: true });
}));

export default router;

