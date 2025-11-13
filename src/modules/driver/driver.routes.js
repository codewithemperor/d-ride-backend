import { Router } from 'express';
import { validate } from '../../shared/middleware/validate.js';
import { upload } from '../../shared/middleware/upload.js';
import {
  getProfileController,
  updateProfileController,
  uploadPhotoController,
  updateVehicleController,
  getDashboardController,
  getSavedAddressesController,
  createSavedAddressController,
  updateSavedAddressController,
  deleteSavedAddressController,
} from './driver.controller.js';
import { authenticate, requireRole } from '../auth/auth.middleware.js';
import { driverValidators } from './driver.validator.js';

const router = Router();

// All driver routes require authentication and DRIVER role
router.use(authenticate);
router.use(requireRole(['DRIVER']));

// Profile routes
router.get('/profile', getProfileController);
router.put('/profile', validate(driverValidators.updateProfileSchema), updateProfileController);
router.put('/profile/photo', upload.single('photo'), uploadPhotoController);
router.put('/vehicle', validate(driverValidators.vehicleDetailsSchema), updateVehicleController);

// Dashboard route
router.get('/dashboard', getDashboardController);

// Saved addresses routes
router.get('/addresses', getSavedAddressesController);
router.post('/addresses', validate(driverValidators.savedAddressSchema), createSavedAddressController);
router.put('/addresses/:addressId', validate(driverValidators.updateSavedAddressSchema), updateSavedAddressController);
router.delete('/addresses/:addressId', deleteSavedAddressController);

export default router;