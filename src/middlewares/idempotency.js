import Idempotency from '../models/Idempotency.js';

export function idempotency({ header = 'Idempotency-Key', ttlSec = 600 } = {}) {
  return async (req, res, next) => {
    const key = req.headers[header.toLowerCase()];
    const userId = req.user?.uid || req.ip;
    if (!key) return next();

    const existing = await Idempotency.findOne({ key, userId });
    if (existing?.response) {
      return res.status(200).json(existing.response);
    }

    const origJson = res.json.bind(res);
    res.json = async (body) => {
      try {
        await Idempotency.updateOne(
          { key, userId },
          {
            $set: {
              key,
              userId,
              response: body,
              expiresAt: new Date(Date.now() + ttlSec * 1000)
            }
          },
          { upsert: true }
        );
      } catch {}
      return origJson(body);
    };

    next();
  };
}

