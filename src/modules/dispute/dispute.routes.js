import express from 'express';
import { authenticate, requireRole } from '../../modules/auth/auth.middleware.js';
import { validate } from '../../shared/middleware/validate.js';
import {
  createDisputeSchema,
  updateDisputeSchema,
  resolveDisputeSchema,
  getDisputesSchema,
} from './dispute.validator.js';
import {
  createDisputeController,
  getUserDisputesController,
  getDisputeDetailsController,
  getAllDisputesController,
  updateDisputeStatusController,
  resolveDisputeController,
  getDisputeStatsController,
  getDisputeTimelineController,
} from './dispute.controller.js';

const router = express.Router();

// User/Driver routes (require authentication)
router.post(
  '/',
  authenticate,
  validate(createDisputeSchema),
  createDisputeController
);

router.get(
  '/',
  authenticate,
  getUserDisputesController
);

router.get(
  '/:disputeId',
  authenticate,
  getDisputeDetailsController
);

router.get(
  '/:disputeId/timeline',
  authenticate,
  getDisputeTimelineController
);

// Admin routes (require admin role)
router.get(
  '/admin/all',
  authenticate,
  requireRole(['ADMIN']),
  validate(getDisputesSchema, 'query'),
  getAllDisputesController
);

router.get(
  '/admin/stats',
  authenticate,
  requireRole(['ADMIN']),
  getDisputeStatsController
);

router.patch(
  '/admin/:disputeId/status',
  authenticate,
  requireRole(['ADMIN']),
  validate(updateDisputeSchema),
  updateDisputeStatusController
);

router.post(
  '/admin/:disputeId/resolve',
  authenticate,
  requireRole(['ADMIN']),
  validate(resolveDisputeSchema),
  resolveDisputeController
);

export default router;