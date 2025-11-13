import { Router } from 'express';
import {
  updateLocationController,
  getLocationHistoryController,
} from './location.controller.js';
import { authenticate, requireRole } from '../auth/auth.middleware.js';

const router = Router();

// All location routes require authentication and DRIVER role
router.use(authenticate);
router.use(requireRole(['DRIVER']));

// Update location
router.post('/update', updateLocationController);

// Get location history
router.get('/history', getLocationHistoryController);

export default router;