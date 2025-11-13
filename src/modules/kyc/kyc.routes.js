import express from 'express';
import multer from 'multer';
import { authenticate, requireRole } from '../../modules/auth/auth.middleware.js';
import { validate } from '../../shared/middleware/validate.js';
import { uploadDocumentSchema, vehicleDetailsSchema, getDocumentUrlSchema } from './kyc.validator.js';
import {
  uploadNationalId,
  uploadDriversLicense,
  uploadVehicleReg,
  getKycStatusController,
  updateVehicleDetailsController,
  getDocumentUrlController,
  updateKycStatusController,
} from './kyc.controller.js';
import { FILE_CONSTANTS } from '../../config/constants.js';

const router = express.Router();

// Multer configuration for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: FILE_CONSTANTS.MAX_KYC_DOC_SIZE,
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = FILE_CONSTANTS.ALLOWED_DOCUMENT_FORMATS;
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file format. Only JPG, PNG, and PDF files are allowed'), false);
    }
  },
});

// Driver routes (require DRIVER role)
router.post(
  '/upload/id',
  authenticate,
  requireRole(['DRIVER']),
  upload.single('document'),
  validate(uploadDocumentSchema),
  uploadNationalId
);

router.post(
  '/upload/license',
  authenticate,
  requireRole(['DRIVER']),
  upload.single('document'),
  validate(uploadDocumentSchema),
  uploadDriversLicense
);

router.post(
  '/upload/vehicle-reg',
  authenticate,
  requireRole(['DRIVER']),
  upload.single('document'),
  validate(uploadDocumentSchema),
  uploadVehicleReg
);

router.get(
  '/status',
  authenticate,
  requireRole(['DRIVER']),
  getKycStatusController
);

router.put(
  '/vehicle-details',
  authenticate,
  requireRole(['DRIVER']),
  validate(vehicleDetailsSchema),
  updateVehicleDetailsController
);

router.get(
  '/document/:documentType',
  authenticate,
  requireRole(['DRIVER']),
  validate(getDocumentUrlSchema, 'params'),
  getDocumentUrlController
);

// Admin routes (require ADMIN role)
router.put(
  '/:driverId/status',
  authenticate,
  requireRole(['ADMIN']),
  updateKycStatusController
);

export default router;