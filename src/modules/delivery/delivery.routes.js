import { Router } from 'express';
import { validate } from '../../shared/middleware/validate.js';
import {
  estimateFareController,
  createDeliveryController,
  acceptDeliveryController,
  rejectDeliveryController,
  updateStatusController,
  completeDeliveryController,
  getActiveDeliveryController,
  trackDeliveryController,
  getUserOrdersController,
  confirmPaymentController,
} from './delivery.controller.js';
import { authenticate, requireRole, requireUser, requireDriver } from '../auth/auth.middleware.js';
import { deliveryValidators } from './delivery.validator.js';

const router = Router();

// Public routes (fare estimation)
router.post('/estimate', validate(deliveryValidators.estimateFareSchema), estimateFareController);

// User routes (require authentication and USER role)
router.post('/request', authenticate, requireUser, validate(deliveryValidators.createDeliverySchema), createDeliveryController);
router.get('/orders', authenticate, requireUser, getUserOrdersController);
router.get('/:deliveryId/track', authenticate, trackDeliveryController);
router.post('/:deliveryId/payment/confirm', authenticate, requireUser, confirmPaymentController);

// Driver routes (require authentication and DRIVER role)
router.post('/:deliveryId/accept', authenticate, requireDriver, acceptDeliveryController);
router.post('/:deliveryId/reject', authenticate, requireDriver, rejectDeliveryController);
router.post('/:deliveryId/status', authenticate, requireDriver, validate(deliveryValidators.updateStatusSchema), updateStatusController);
router.post('/:deliveryId/complete/confirm', authenticate, requireDriver, completeDeliveryController);
router.get('/active', authenticate, requireDriver, getActiveDeliveryController);

export default router;