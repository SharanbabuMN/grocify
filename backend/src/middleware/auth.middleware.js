import { verifyAccessToken } from '../utils/jwt.js';

/**
 * Middleware to authenticate user via JWT access token.
 */
export const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }

  const token = authHeader.split(' ')[1];
  const decoded = verifyAccessToken(token);

  if (!decoded) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }

  // Attach user to request
  req.user = {
    userId: decoded.userId,
    role: decoded.role,
    permissions: decoded.permissions || [],
  };

  next();
};

export const authorize = (requiredPermission) => {
  return (req, res, next) => {
    console.log('[AuthMiddleware] authorize requiredPermission:', requiredPermission);
    console.log('[AuthMiddleware] req.user:', req.user);
    if (!req.user) {
      console.log('[AuthMiddleware] Fail: No req.user');
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    if (req.user.role === 'OWNER' || req.user.role === 'SUPER_ADMIN') {
      console.log('[AuthMiddleware] Pass: Role matches owner/super_admin override');
      return next();
    }

    const hasPerm = req.user.permissions.includes(requiredPermission);
    console.log('[AuthMiddleware] Permission check result:', hasPerm);
    if (!hasPerm) {
      console.log('[AuthMiddleware] Fail: Forbidden');
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    next();
  };
};
