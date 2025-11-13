import express from 'express';
import { logger } from '../shared/utils/logger.js';

// Import all route modules
import authRoutes from '../modules/auth/auth.routes.js';
import driverRoutes from '../modules/driver/driver.routes.js';
import userRoutes from '../modules/user/user.routes.js';
import kycRoutes from '../modules/kyc/kyc.routes.js';
import deliveryRoutes from '../modules/delivery/delivery.routes.js';
import locationRoutes from '../modules/location/location.routes.js';
import disputeRoutes from '../modules/dispute/dispute.routes.js';
import notificationRoutes from '../modules/notification/notification.routes.js';
import adminRoutes from '../modules/admin/admin.routes.js';

/**
 * Register all application routes
 * @param {Express} app - Express application instance
 */
export const registerRoutes = (app) => {
  // API health check
  app.get('/api/health', (req, res) => {
    res.json({
      success: true,
      message: 'D-Ride API is healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV || 'development',
      version: '1.0.0',
    });
  });

  // API info endpoint
  app.get('/api', (req, res) => {
    res.json({
      success: true,
      message: 'D-Ride Delivery Platform API',
      version: '1.0.0',
      documentation: '/api/docs',
      endpoints: {
        auth: '/api/auth',
        driver: '/api/driver',
        user: '/api/user',
        kyc: '/api/kyc',
        delivery: '/api/delivery',
        location: '/api/location',
        dispute: '/api/dispute',
        notifications: '/api/notifications',
        admin: '/api/admin',
      },
    });
  });

  // Register all route modules with their base paths
  app.use('/api/auth', authRoutes);
  app.use('/api/driver', driverRoutes);
  app.use('/api/user', userRoutes);
  app.use('/api/kyc', kycRoutes);
  app.use('/api/delivery', deliveryRoutes);
  app.use('/api/location', locationRoutes);
  app.use('/api/dispute', disputeRoutes);
  app.use('/api/notifications', notificationRoutes);
  app.use('/api/admin', adminRoutes);

  // API documentation route (placeholder)
  app.get('/api/docs', (req, res) => {
    res.json({
      success: true,
      message: 'API Documentation',
      docs: {
        swagger: '/api/docs/swagger',
        postman: '/api/docs/postman',
        readme: 'https://github.com/your-repo/d-ride-backend/blob/main/README.md',
      },
      endpoints: {
        authentication: {
          'POST /api/auth/signup': 'Register new user',
          'POST /api/auth/login': 'User login',
          'POST /api/auth/logout': 'User logout',
          'POST /api/auth/reset-password/request': 'Request password reset',
          'POST /api/auth/reset-password/verify-otp': 'Verify OTP',
          'POST /api/auth/reset-password/set-new': 'Set new password',
        },
        driver: {
          'GET /api/driver/profile': 'Get driver profile',
          'PUT /api/driver/profile': 'Update driver profile',
          'POST /api/driver/profile/photo': 'Upload profile photo',
          'PUT /api/driver/vehicle': 'Update vehicle details',
          'GET /api/driver/dashboard': 'Get driver dashboard',
          'GET /api/driver/addresses': 'Get saved addresses',
          'POST /api/driver/addresses': 'Create saved address',
          'PUT /api/driver/addresses/:id': 'Update saved address',
          'DELETE /api/driver/addresses/:id': 'Delete saved address',
        },
        user: {
          'GET /api/user/profile': 'Get user profile',
          'PUT /api/user/profile': 'Update user profile',
          'POST /api/user/profile/photo': 'Upload profile photo',
          'GET /api/user/orders': 'Get order history',
          'GET /api/user/orders/:id': 'Get order details',
          'POST /api/user/orders/:id/cancel': 'Cancel order',
          'POST /api/user/orders/:id/rate': 'Rate driver',
        },
        delivery: {
          'POST /api/delivery/estimate': 'Get fare estimate',
          'POST /api/delivery/request': 'Create delivery request',
          'POST /api/delivery/:id/accept': 'Accept delivery',
          'POST /api/delivery/:id/reject': 'Reject delivery',
          'POST /api/delivery/:id/status': 'Update delivery status',
          'POST /api/delivery/:id/complete': 'Complete delivery',
          'GET /api/delivery/active': 'Get active delivery',
          'GET /api/delivery/:id/track': 'Track delivery',
        },
        location: {
          'POST /api/location/update': 'Update driver location',
          'GET /api/location/history': 'Get location history',
        },
        kyc: {
          'POST /api/kyc/upload/id': 'Upload national ID',
          'POST /api/kyc/upload/license': 'Upload driver license',
          'POST /api/kyc/upload/vehicle-reg': 'Upload vehicle registration',
          'GET /api/kyc/status': 'Get KYC status',
          'PUT /api/kyc/vehicle': 'Update vehicle details',
        },
        notifications: {
          'POST /api/notifications/register-device': 'Register device token',
          'DELETE /api/notifications/unregister-device': 'Unregister device token',
          'GET /api/notifications/history': 'Get notification history',
          'PATCH /api/notifications/:id/read': 'Mark notification as read',
          'PATCH /api/notifications/read-all': 'Mark all notifications as read',
        },
        dispute: {
          'POST /api/dispute': 'Create dispute',
          'GET /api/dispute': 'Get user disputes',
          'GET /api/dispute/:id': 'Get dispute details',
          'GET /api/dispute/admin/all': 'Get all disputes (admin)',
          'PATCH /api/dispute/admin/:id/status': 'Update dispute status (admin)',
          'POST /api/dispute/admin/:id/resolve': 'Resolve dispute (admin)',
        },
        admin: {
          'GET /api/admin/dashboard/stats': 'Get dashboard statistics',
          'GET /api/admin/users': 'Get all users',
          'GET /api/admin/users/:id': 'Get user details',
          'DELETE /api/admin/users/:id': 'Delete user',
          'GET /api/admin/drivers': 'Get all drivers',
          'GET /api/admin/drivers/:id': 'Get driver details',
          'GET /api/admin/drivers/kyc/pending': 'Get pending KYC drivers',
          'GET /api/admin/drivers/:id/documents': 'Get driver documents',
          'POST /api/admin/drivers/:id/kyc/:type/approve': 'Approve KYC document',
          'POST /api/admin/drivers/:id/kyc/:type/reject': 'Reject KYC document',
          'GET /api/admin/orders': 'Get all orders',
          'GET /api/admin/orders/:id': 'Get order details',
          'PATCH /api/admin/orders/:id/status': 'Update order status',
        },
      },
    });
  });

  // 404 handler for undefined API routes
  app.use('/api/*', (req, res) => {
    logger.warn('API route not found:', {
      url: req.originalUrl,
      method: req.method,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
    });

    res.status(404).json({
      success: false,
      message: 'API endpoint not found',
      error: {
        code: 'NOT_FOUND',
        path: req.originalUrl,
        method: req.method,
      },
    });
  });

  // Log all registered routes
  logger.info('Routes registered successfully', {
    routes: [
      '/api/auth',
      '/api/driver',
      '/api/user',
      '/api/kyc',
      '/api/delivery',
      '/api/location',
      '/api/dispute',
      '/api/notifications',
      '/api/admin',
    ],
  });
};

/**
 * Get all registered routes
 * @returns {Array} Array of registered routes
 */
export const getRegisteredRoutes = () => {
  return [
    {
      path: '/api/auth',
      description: 'Authentication endpoints',
      methods: ['POST', 'PATCH'],
    },
    {
      path: '/api/driver',
      description: 'Driver management endpoints',
      methods: ['GET', 'POST', 'PUT', 'PATCH'],
    },
    {
      path: '/api/user',
      description: 'User management endpoints',
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    },
    {
      path: '/api/kyc',
      description: 'KYC verification endpoints',
      methods: ['GET', 'POST', 'PUT', 'PATCH'],
    },
    {
      path: '/api/delivery',
      description: 'Delivery management endpoints',
      methods: ['GET', 'POST', 'PUT', 'PATCH'],
    },
    {
      path: '/api/location',
      description: 'Location tracking endpoints',
      methods: ['GET', 'POST'],
    },
    {
      path: '/api/dispute',
      description: 'Dispute management endpoints',
      methods: ['GET', 'POST', 'PATCH'],
    },
    {
      path: '/api/notifications',
      description: 'Notification management endpoints',
      methods: ['GET', 'POST', 'PATCH', 'DELETE'],
    },
    {
      path: '/api/admin',
      description: 'Admin management endpoints',
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    },
  ];
};

/**
 * Route validation middleware
 * Validates route configuration
 */
export const validateRoutes = () => {
  const routes = getRegisteredRoutes();
  
  // Check for duplicate paths
  const paths = routes.map(r => r.path);
  const duplicates = paths.filter((path, index) => paths.indexOf(path) !== index);
  
  if (duplicates.length > 0) {
    logger.warn('Duplicate route paths found:', duplicates);
  }
  
  // Check for invalid paths
  const invalidPaths = paths.filter(path => !path.startsWith('/api/'));
  if (invalidPaths.length > 0) {
    logger.warn('Invalid route paths found:', invalidPaths);
  }
  
  return {
    valid: duplicates.length === 0 && invalidPaths.length === 0,
    duplicates,
    invalidPaths,
    totalRoutes: routes.length,
  };
};

export default registerRoutes;