import { logger } from '../../shared/utils/logger.js';
import { errorResponse } from '../../shared/utils/response.js';

/**
 * Admin authorization middleware
 * Verifies that the authenticated user has ADMIN role
 */
export const requireAdmin = (req, res, next) => {
  try {
    // Check if user is authenticated (should be done by authenticate middleware first)
    if (!req.user) {
      logger.warn('Admin middleware called without authentication');
      return errorResponse(res, 'Authentication required', 401);
    }

    // Check if user has ADMIN role
    if (req.user.role !== 'ADMIN') {
      logger.warn(`Unauthorized admin access attempt by user ${req.user.id} with role ${req.user.role}`);
      return errorResponse(res, 'Admin access required', 403);
    }

    // Check if user is active
    if (!req.user.isActive || req.user.isDeleted) {
      logger.warn(`Inactive admin access attempt by user ${req.user.id}`);
      return errorResponse(res, 'Account is not active', 403);
    }

    // User is admin, proceed
    logger.debug(`Admin access granted to user ${req.user.id}`);
    next();
  } catch (error) {
    logger.error('Admin middleware error:', error);
    return errorResponse(res, 'Internal server error', 500);
  }
};

/**
 * Optional admin middleware
 * Attaches admin status to request without failing if not admin
 */
export const optionalAdmin = (req, res, next) => {
  try {
    // Check if user is authenticated
    if (!req.user) {
      req.isAdmin = false;
      return next();
    }

    // Set admin status
    req.isAdmin = req.user.role === 'ADMIN';
    
    next();
  } catch (error) {
    logger.error('Optional admin middleware error:', error);
    req.isAdmin = false;
    next();
  }
};

/**
 * Admin permission check middleware factory
 * Creates middleware that checks for specific admin permissions
 */
export const requireAdminPermission = (permission) => {
  return (req, res, next) => {
    try {
      // First check if user is admin
      if (!req.user || req.user.role !== 'ADMIN') {
        return errorResponse(res, 'Admin access required', 403);
      }

      // Check if user has the required permission
      // This would require a permissions system in the database
      // For now, all admins have all permissions
      const userPermissions = req.user.permissions || []; // Would be fetched from DB
      
      if (!userPermissions.includes(permission) && !userPermissions.includes('ALL')) {
        logger.warn(`Admin ${req.user.id} lacks permission: ${permission}`);
        return errorResponse(res, `Insufficient permissions: ${permission}`, 403);
      }

      // User has permission, proceed
      logger.debug(`Admin permission granted: ${permission} to user ${req.user.id}`);
      next();
    } catch (error) {
      logger.error('Admin permission middleware error:', error);
      return errorResponse(res, 'Internal server error', 500);
    }
  };
};

/**
 * Super admin middleware (if you want multiple admin levels)
 */
export const requireSuperAdmin = (req, res, next) => {
  try {
    if (!req.user || req.user.role !== 'ADMIN') {
      return errorResponse(res, 'Admin access required', 403);
    }

    // Check if user is super admin
    if (!req.user.isSuperAdmin) {
      logger.warn(`Super admin access denied to user ${req.user.id}`);
      return errorResponse(res, 'Super admin access required', 403);
    }

    next();
  } catch (error) {
    logger.error('Super admin middleware error:', error);
    return errorResponse(res, 'Internal server error', 500);
  }
};

/**
 * Log admin action middleware
 * Logs all admin actions for audit trail
 */
export const logAdminAction = (action) => {
  return (req, res, next) => {
    try {
      // Log the admin action
      logger.info(`Admin action: ${action}`, {
        adminId: req.user?.id,
        adminEmail: req.user?.email,
        ip: req.ip,
        userAgent: req.get('User-Agent'),
        method: req.method,
        url: req.originalUrl,
        body: req.method !== 'GET' ? JSON.stringify(req.body) : undefined,
        timestamp: new Date().toISOString(),
      });

      // Attach action info to request for use in controllers
      req.adminAction = {
        action,
        timestamp: new Date(),
        adminId: req.user?.id,
      };

      next();
    } catch (error) {
      logger.error('Log admin action middleware error:', error);
      next();
    }
  };
};