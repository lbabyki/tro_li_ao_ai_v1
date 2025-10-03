import { firebaseApp } from '../config/firebase.js';

export async function authFirebase(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Missing token' } });
    const admin = firebaseApp();
    const decoded = await admin.auth().verifyIdToken(token, true);
    req.user = {
      uid: decoded.uid,
      email: decoded.email,
      roles: decoded.roles || decoded['custom:roles'] || decoded.roles || [],
      tenantId: decoded.tenantId || decoded['custom:tenantId'] || 'default'
    };
    next();
  } catch (err) {
    next({ status: 401, code: 'UNAUTHORIZED', message: 'Invalid token' });
  }
}

