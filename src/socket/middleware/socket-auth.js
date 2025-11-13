import { verifyToken } from '../../shared/utils/jwt.js';
import { exists } from '../../config/redis.js';
import { UnauthorizedError } from '../../shared/errors/index.js';
import { logger } from '../../shared/utils/logger.js';

/**
 * Socket.IO authentication middleware
 * @param {Object} socket - Socket instance
 * @param {Function} next - Next function
 */
export const authenticateSocket = async (socket, next) => {
  try {
    const token = socket.handshake.auth.token;

    if (!token) {
      throw UnauthorizedError.missingToken();
    }

    // Verify JWT token
    const decoded = verifyToken(token);

    // Check if token is blacklisted
    const isBlacklisted = await exists(`blacklist:${token}`);
    if (isBlacklisted) {
      throw UnauthorizedError.tokenRevoked();
    }

    // Attach user to socket
    socket.user = decoded;
    socket.userId = decoded.userId;
    socket.userRole = decoded.role;

    logger.info(`Socket authenticated: ${socket.userId} (${socket.userRole})`);

    next();
  } catch (error) {
    logger.error('Socket authentication error:', error);
    next(new Error('Authentication failed'));
  }
};

/**
 * Role-based socket middleware
 * @param {Array<string>} allowedRoles - Array of allowed roles
 * @returns {Function} Middleware function
 */
export const requireSocketRole = (allowedRoles) => {
  return (socket, next) => {
    try {
      if (!socket.user || !allowedRoles.includes(socket.user.role)) {
        throw UnauthorizedError.insufficientPermissions(allowedRoles.join(', '));
      }

      next();
    } catch (error) {
      logger.error('Socket role authorization error:', error);
      next(new Error('Authorization failed'));
    }
  };
};

/**
 * Driver-specific socket middleware
 * @param {Object} socket - Socket instance
 * @param {Function} next - Next function
 */
export const requireDriverSocket = (socket, next) => {
  try {
    if (!socket.user || socket.user.role !== 'DRIVER') {
      throw UnauthorizedError.insufficientPermissions('DRIVER');
    }

    next();
  } catch (error) {
    logger.error('Driver socket authorization error:', error);
    next(new Error('Driver authorization failed'));
  }
};

/**
 * User-specific socket middleware
 * @param {Object} socket - Socket instance
 * @param {Function} next - Next function
 */
export const requireUserSocket = (socket, next) => {
  try {
    if (!socket.user || socket.user.role !== 'USER') {
      throw UnauthorizedError.insufficientPermissions('USER');
    }

    next();
  } catch (error) {
    logger.error('User socket authorization error:', error);
    next(new Error('User authorization failed'));
  }
};

/**
 * Admin-specific socket middleware
 * @param {Object} socket - Socket instance
 * @param {Function} next - Next function
 */
export const requireAdminSocket = (socket, next) => {
  try {
    if (!socket.user || socket.user.role !== 'ADMIN') {
      throw UnauthorizedError.insufficientPermissions('ADMIN');
    }

    next();
  } catch (error) {
    logger.error('Admin socket authorization error:', error);
    next(new Error('Admin authorization failed'));
  }
};