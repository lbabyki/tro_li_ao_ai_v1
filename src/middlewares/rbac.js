export function rbac(roles = []) {
  return (req, res, next) => {
    const userRoles = req.user?.roles || [];
    const ok = roles.length === 0 || roles.some((r) => userRoles.includes(r));
    if (!ok) return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Insufficient role' } });
    next();
  };
}

