import express from 'express';
import multer from 'multer';
import { authenticate, requireRole } from '../../modules/auth/auth.middleware.js';
import { validate } from '../../shared/middleware/validate.js';
import {
  updateProfileSchema,
  createSavedAddressSchema,
  updateSavedAddressSchema,
  cancelOrderSchema,
  rateOrderSchema,
  getOrderHistorySchema,
} from './user.validator.js';
import {
  getProfileController,
  updateProfileController,
  uploadPhotoController,
  getSavedAddressesController,
  createSavedAddressController,
  updateSavedAddressController,
  deleteSavedAddressController,
  getOrderHistoryController,
  getOrderDetailsController,
  cancelOrderController,
  rateDriverController,
  getUserStatsController,
  deleteAccountController,
} from './user.controller.js';
import { FILE_CONSTANTS } from '../../config/constants.js';

const router = express.Router();

// Multer configuration for profile photo upload
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: FILE_CONSTANTS.MAX_PROFILE_PIC_SIZE,
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = FILE_CONSTANTS.ALLOWED_IMAGE_FORMATS;
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file format. Only JPG and PNG files are allowed'), false);
    }
  },
});

// Profile routes
router.get(
  '/profile',
  authenticate,
  requireRole(['USER']),
  getProfileController
);

router.put(
  '/profile',
  authenticate,
  requireRole(['USER']),
  validate(updateProfileSchema),
  updateProfileController
);

router.put(
  '/profile/photo',
  authenticate,
  requireRole(['USER']),
  upload.single('photo'),
  uploadPhotoController
);

router.get(
  '/stats',
  authenticate,
  requireRole(['USER']),
  getUserStatsController
);

router.delete(
  '/account',
  authenticate,
  requireRole(['USER']),
  deleteAccountController
);

// Saved addresses routes
router.get(
  '/addresses',
  authenticate,
  requireRole(['USER']),
  getSavedAddressesController
);

router.post(
  '/addresses',
  authenticate,
  requireRole(['USER']),
  validate(createSavedAddressSchema),
  createSavedAddressController
);

router.put(
  '/addresses/:addressId',
  authenticate,
  requireRole(['USER']),
  validate(updateSavedAddressSchema),
  updateSavedAddressController
);

router.delete(
  '/addresses/:addressId',
  authenticate,
  requireRole(['USER']),
  deleteSavedAddressController
);

// Order routes
router.get(
  '/orders',
  authenticate,
  requireRole(['USER']),
  validate(getOrderHistorySchema, 'query'),
  getOrderHistoryController
);

router.get(
  '/orders/:orderId',
  authenticate,
  requireRole(['USER']),
  getOrderDetailsController
);

router.post(
  '/orders/:orderId/cancel',
  authenticate,
  requireRole(['USER']),
  validate(cancelOrderSchema),
  cancelOrderController
);

router.post(
  '/orders/:orderId/rate',
  authenticate,
  requireRole(['USER']),
  validate(rateOrderSchema),
  rateDriverController
);

export default router;