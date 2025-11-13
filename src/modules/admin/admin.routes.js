import express from 'express';
import { authenticate, requireRole } from '../../modules/auth/auth.middleware.js';
import { requireAdmin, logAdminAction } from './admin.middleware.js';
import { validate } from '../../shared/middleware/validate.js';
import {
  userSearchSchema,
  kycActionSchema,
  orderUpdateSchema,
  userUpdateSchema,
  driverUpdateSchema,
  disputeFilterSchema,
  notificationSendSchema,
  statsFilterSchema,
} from './admin.validator.js';
import {
  getDashboardStatsController,
  getAllUsersController,
  getUserDetailsController,
  deleteUserController,
  getAllDriversController,
  getDriverDetailsController,
  getPendingKycDriversController,
  getDriverDocumentsController,
  approveKycDocumentController,
  rejectKycDocumentController,
  getAllOrdersController,
  getOrderDetailsController,
  updateOrderStatusController,
  sendNotificationController,
  getSystemStatsController,
  exportDataController,
} from './admin.controller.js';

const router = express.Router();

// All admin routes require authentication and admin role
router.use(authenticate);
router.use(requireRole(['ADMIN']));

// Dashboard routes
router.get(
  '/dashboard/stats',
  logAdminAction('VIEW_DASHBOARD_STATS'),
  getDashboardStatsController
);

router.get(
  '/dashboard/system',
  logAdminAction('VIEW_SYSTEM_STATS'),
  getSystemStatsController
);

// User management routes
router.get(
  '/users',
  logAdminAction('VIEW_USERS'),
  validate(userSearchSchema, 'query'),
  getAllUsersController
);

router.get(
  '/users/:userId',
  logAdminAction('VIEW_USER_DETAILS'),
  getUserDetailsController
);

router.put(
  '/users/:userId',
  logAdminAction('UPDATE_USER'),
  validate(userUpdateSchema),
  getUserDetailsController // Reuse for update
);

router.delete(
  '/users/:userId',
  logAdminAction('DELETE_USER'),
  deleteUserController
);

// Driver management routes
router.get(
  '/drivers',
  logAdminAction('VIEW_DRIVERS'),
  validate(userSearchSchema, 'query'),
  getAllDriversController
);

router.get(
  '/drivers/:driverId',
  logAdminAction('VIEW_DRIVER_DETAILS'),
  getDriverDetailsController
);

router.get(
  '/drivers/kyc/pending',
  logAdminAction('VIEW_PENDING_KYC'),
  validate(userSearchSchema, 'query'),
  getPendingKycDriversController
);

router.get(
  '/drivers/:driverId/documents',
  logAdminAction('VIEW_DRIVER_DOCUMENTS'),
  getDriverDocumentsController
);

router.post(
  '/drivers/:driverId/kyc/:documentType/approve',
  logAdminAction('APPROVE_KYC'),
  approveKycDocumentController
);

router.post(
  '/drivers/:driverId/kyc/:documentType/reject',
  logAdminAction('REJECT_KYC'),
  validate(kycActionSchema),
  rejectKycDocumentController
);

router.put(
  '/drivers/:driverId',
  logAdminAction('UPDATE_DRIVER'),
  validate(driverUpdateSchema),
  getDriverDetailsController // Reuse for update
);

// Order management routes
router.get(
  '/orders',
  logAdminAction('VIEW_ORDERS'),
  validate(userSearchSchema, 'query'),
  getAllOrdersController
);

router.get(
  '/orders/:orderId',
  logAdminAction('VIEW_ORDER_DETAILS'),
  getOrderDetailsController
);

router.patch(
  '/orders/:orderId/status',
  logAdminAction('UPDATE_ORDER_STATUS'),
  validate(orderUpdateSchema),
  updateOrderStatusController
);

// Dispute management routes
router.get(
  '/disputes',
  logAdminAction('VIEW_DISPUTES'),
  validate(disputeFilterSchema, 'query'),
  // This would use the dispute controller with admin routes
  // For now, just a placeholder
  (req, res, next) => {
    res.json({ message: 'Dispute management - to be implemented' });
  }
);

// Notification routes
router.post(
  '/notifications/send',
  logAdminAction('SEND_NOTIFICATION'),
  validate(notificationSendSchema),
  sendNotificationController
);

// Data export routes
router.post(
  '/export/:type',
  logAdminAction('EXPORT_DATA'),
  validate(statsFilterSchema),
  exportDataController
);

// Analytics routes
router.get(
  '/analytics/revenue',
  logAdminAction('VIEW_REVENUE_ANALYTICS'),
  validate(statsFilterSchema, 'query'),
  (req, res, next) => {
    // This would implement revenue analytics
    res.json({ message: 'Revenue analytics - to be implemented' });
  }
);

router.get(
  '/analytics/growth',
  logAdminAction('VIEW_GROWTH_ANALYTICS'),
  validate(statsFilterSchema, 'query'),
  (req, res, next) => {
    // This would implement growth analytics
    res.json({ message: 'Growth analytics - to be implemented' });
  }
);

// Settings routes
router.get(
  '/settings',
  logAdminAction('VIEW_SETTINGS'),
  (req, res, next) => {
    // This would implement system settings management
    res.json({ message: 'System settings - to be implemented' });
  }
);

router.put(
  '/settings',
  logAdminAction('UPDATE_SETTINGS'),
  (req, res, next) => {
    // This would implement system settings updates
    res.json({ message: 'System settings update - to be implemented' });
  }
);

export default router;