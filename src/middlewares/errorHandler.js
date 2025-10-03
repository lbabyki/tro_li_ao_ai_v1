export function errorHandler(err, _req, res, _next) {
  const status = err.status || 500;
  const code = err.code || 'INTERNAL_ERROR';
  const message = err.message || 'Internal Server Error';
  const details = err.details;
  res.status(status).json({ error: { code, message, ...(details ? { details } : {}) } });
}

