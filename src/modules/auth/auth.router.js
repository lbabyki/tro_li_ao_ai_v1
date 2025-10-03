import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../../shared/utils.js';
import { firebaseApp } from '../../config/firebase.js';
import { env } from '../../config/env.js';

const router = Router();

// POST /v1/auth/register
// Create Firebase user via Admin SDK
router.post(
  '/register',
  asyncHandler(async (req, res) => {
    const Body = z.object({
      email: z.string().email(),
      password: z.string().min(6),
      displayName: z.string().min(1).max(100).optional(),
    });
    const { email, password, displayName } = Body.parse(req.body || {});

    const admin = firebaseApp();
    const userRecord = await admin.auth().createUser({ email, password, displayName });

    // Optionally set initial custom claims here (e.g., roles)
    // await admin.auth().setCustomUserClaims(userRecord.uid, { roles: ['student'] });

    res.status(201).json({
      uid: userRecord.uid,
      email: userRecord.email,
      displayName: userRecord.displayName || null,
    });
  })
);

// POST /v1/auth/login
// Proxy to Firebase Identity Toolkit signInWithPassword to get idToken/refreshToken
router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const Body = z.object({
      email: z.string().email(),
      password: z.string().min(6),
    });
    const { email, password } = Body.parse(req.body || {});

    if (!env.FIREBASE_WEB_API_KEY) {
      return res.status(500).json({
        error: {
          code: 'CONFIG_MISSING',
          message: 'FIREBASE_WEB_API_KEY is not configured',
        },
      });
    }

    const url = `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${encodeURIComponent(
      env.FIREBASE_WEB_API_KEY
    )}`;
    const r = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, returnSecureToken: true }),
    });

    const data = await r.json();
    if (!r.ok) {
      return res.status(400).json({
        error: {
          code: data?.error?.message || 'AUTH_FAILED',
          message: 'Invalid email or password',
        },
      });
    }

    // Pass through selected fields
    const {
      idToken,
      refreshToken,
      expiresIn,
      localId,
      email: respEmail,
      displayName,
    } = data;

    res.json({
      idToken,
      refreshToken,
      expiresIn,
      uid: localId,
      email: respEmail,
      displayName: displayName || null,
    });
  })
);

export default router;

