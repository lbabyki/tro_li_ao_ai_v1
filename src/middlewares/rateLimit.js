import RateHit from '../models/RateHit.js';

export function rateLimit({ windowSec = 60, max = 60 } = {}) {
  return async (req, res, next) => {
    const key = `${req.user?.uid || req.ip}:${req.route?.path || req.path}`;
    const now = new Date();
    const expireAt = new Date(now.getTime() + windowSec * 1000);

    await RateHit.create({ key, ts: expireAt });

    const since = new Date(now.getTime() - windowSec * 1000);
    const count = await RateHit.countDocuments({ key, ts: { $gt: since } });
    res.setHeader('X-RateLimit-Limit', String(max));
    res.setHeader('X-RateLimit-Remaining', String(Math.max(0, max - count)));
    if (count > max) {
      return res.status(429).json({ error: { code: 'RATE_LIMITED', message: 'Too many requests' } });
    }
    next();
  };
}

