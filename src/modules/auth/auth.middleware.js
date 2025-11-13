import { verifyToken } from '../../shared/utils/jwt.js';
import { exists } from '../../config/redis.js';
import { UnauthorizedError } from '../../shared/errors/index.js';
import { logger } from '../../shared/utils/logger.js';

/**
 * Authentication middleware
 * Verifies JWT token and attaches user to request
 */
export const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw UnauthorizedError.missingToken();
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix

    // Verify token
    const decoded = verifyToken(token);

    // Check if token is blacklisted (optional implementation)
    const isBlacklisted = await exists(`blacklist:${token}`);
    if (isBlacklisted) {
      throw UnauthorizedError.tokenRevoked();
    }

    // Attach user to request
    req.user = decoded;
    req.token = token;

    next();
  } catch (error) {
    logger.error('Authentication middleware error:', error);
    next(error);
  }
};

/**
 * Role-based authorization middleware
 * Checks if user has required role
 * @param {Array<string>} allowedRoles - Array of allowed roles
 */
export const requireRole = (allowedRoles) => {
  return (req, res, next) => {
    try {
      if (!req.user) {
        throw UnauthorizedError.missingToken();
      }

      if (!allowedRoles.includes(req.user.role)) {
        throw UnauthorizedError.insufficientPermissions(allowedRoles.join(', '));
      }

      next();
    } catch (error) {
      logger.error('Role authorization error:', error);
      next(error);
    }
  };
};

/**
 * Optional authentication middleware
 * Doesn't fail if no token, but attaches user if token valid
 */
export const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);

      try {
        const decoded = verifyToken(token);
        const isBlacklisted = await exists(`blacklist:${token}`);
        
        if (!isBlacklisted) {
          req.user = decoded;
          req.token = token;
        }
      } catch (tokenError) {
        // Token is invalid, but we continue without user
        logger.debug('Optional auth: Invalid token provided');
      }
    }

    next();
  } catch (error) {
    logger.error('Optional authentication middleware error:', error);
    next(error);
  }
};

/**
 * Driver-specific middleware
 * Ensures user is a driver and has approved KYC
 */
export const requireDriver = (req, res, next) => {
  try {
    if (!req.user || req.user.role !== 'DRIVER') {
      throw UnauthorizedError.insufficientPermissions('DRIVER');
    }

    // TODO: Check if driver has approved KYC (requires database query)
    // For now, just check role

    next();
  } catch (error) {
    logger.error('Driver authorization error:', error);
    next(error);
  }
};

/**
 * Admin-specific middleware
 * Ensures user is an admin
 */
export const requireAdmin = (req, res, next) => {
  try {
    if (!req.user || req.user.role !== 'ADMIN') {
      throw UnauthorizedError.insufficientPermissions('ADMIN');
    }

    next();
  } catch (error) {
    logger.error('Admin authorization error:', error);
    next(error);
  }
};

/**
 * User-specific middleware
 * Ensures user is a customer (not driver or admin)
 */
export const requireUser = (req, res, next) => {
  try {
    if (!req.user || req.user.role !== 'USER') {
      throw UnauthorizedError.insufficientPermissions('USER');
    }

    next();
  } catch (error) {
    logger.error('User authorization error:', error);
    next(error);
  }
};