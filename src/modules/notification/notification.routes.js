import express from 'express';
import { authenticate } from '../../modules/auth/auth.middleware.js';
import { validate } from '../../shared/middleware/validate.js';
import {
  registerDeviceSchema,
  sendTestNotificationSchema,
  markAsReadSchema,
  getNotificationHistorySchema,
} from './notification.validator.js';
import {
  registerDeviceController,
  unregisterDeviceController,
  getNotificationHistoryController,
  markAsReadController,
  markAllAsReadController,
  getUnreadCountController,
  sendTestNotificationController,
  deleteDeviceController,
  getUserDevicesController,
} from './notification.controller.js';

const router = express.Router();

// Device management routes
router.post(
  '/register-device',
  authenticate,
  validate(registerDeviceSchema),
  registerDeviceController
);

router.post(
  '/unregister-device',
  authenticate,
  validate(registerDeviceSchema), // Reuse same schema for token validation
  unregisterDeviceController
);

router.get(
  '/devices',
  authenticate,
  getUserDevicesController
);

router.delete(
  '/devices/:deviceId',
  authenticate,
  deleteDeviceController
);

// Notification management routes
router.get(
  '/history',
  authenticate,
  validate(getNotificationHistorySchema, 'query'),
  getNotificationHistoryController
);

router.get(
  '/unread-count',
  authenticate,
  getUnreadCountController
);

router.patch(
  '/:notificationId/read',
  authenticate,
  validate(markAsReadSchema, 'params'),
  markAsReadController
);

router.patch(
  '/read-all',
  authenticate,
  markAllAsReadController
);

// Test/Development routes
router.post(
  '/test',
  authenticate,
  validate(sendTestNotificationSchema),
  sendTestNotificationController
);

export default router;