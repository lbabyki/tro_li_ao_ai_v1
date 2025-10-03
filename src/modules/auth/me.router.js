import { Router } from 'express';
import { asyncHandler } from '../../shared/utils.js';

const router = Router();

router.get('/', asyncHandler(async (req, res) => {
  // placeholder: read profile from DB in real app
  res.json({ uid: req.user.uid, email: req.user.email, roles: req.user.roles || [], subscription: { plan: 'free' } });
}));

router.patch('/', asyncHandler(async (req, res) => {
  // placeholder update profile
  res.json({ ok: true, updated: req.body || {} });
}));

export default router;

