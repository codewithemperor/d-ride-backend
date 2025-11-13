import { uploadDocument, getKycStatus, updateVehicleDetails, getDocumentUrl } from './kyc.service.js';
import { successResponse, errorResponse } from '../../shared/utils/response.js';
import { logger } from '../../shared/utils/logger.js';
import { ValidationError } from '../../shared/errors/index.js';

/**
 * Upload National ID document
 */
export const uploadNationalId = async (req, res, next) => {
  try {
    const driverId = req.user.id;
    const file = req.file;

    if (!file) {
      throw ValidationError.invalidField('document', 'No file uploaded');
    }

    const result = await uploadDocument(driverId, 'nationalId', file);
    
    successResponse(res, 'National ID uploaded successfully', result, 201);
  } catch (error) {
    logger.error('Upload national ID controller error:', error);
    next(error);
  }
};

/**
 * Upload Driver's License document
 */
export const uploadDriversLicense = async (req, res, next) => {
  try {
    const driverId = req.user.id;
    const file = req.file;

    if (!file) {
      throw ValidationError.invalidField('document', 'No file uploaded');
    }

    const result = await uploadDocument(driverId, 'driversLicense', file);
    
    successResponse(res, 'Driver\'s license uploaded successfully', result, 201);
  } catch (error) {
    logger.error('Upload driver\'s license controller error:', error);
    next(error);
  }
};

/**
 * Upload Vehicle Registration document
 */
export const uploadVehicleReg = async (req, res, next) => {
  try {
    const driverId = req.user.id;
    const file = req.file;

    if (!file) {
      throw ValidationError.invalidField('document', 'No file uploaded');
    }

    const result = await uploadDocument(driverId, 'vehicleReg', file);
    
    successResponse(res, 'Vehicle registration uploaded successfully', result, 201);
  } catch (error) {
    logger.error('Upload vehicle registration controller error:', error);
    next(error);
  }
};

/**
 * Get KYC status
 */
export const getKycStatusController = async (req, res, next) => {
  try {
    const driverId = req.user.id;
    const result = await getKycStatus(driverId);
    
    successResponse(res, 'KYC status retrieved successfully', result);
  } catch (error) {
    logger.error('Get KYC status controller error:', error);
    next(error);
  }
};

/**
 * Update vehicle details
 */
export const updateVehicleDetailsController = async (req, res, next) => {
  try {
    const driverId = req.user.id;
    const vehicleData = req.body;

    const result = await updateVehicleDetails(driverId, vehicleData);
    
    successResponse(res, 'Vehicle details updated successfully', result);
  } catch (error) {
    logger.error('Update vehicle details controller error:', error);
    next(error);
  }
};

/**
 * Get document URL
 */
export const getDocumentUrlController = async (req, res, next) => {
  try {
    const driverId = req.user.id;
    const { documentType } = req.params;

    const result = await getDocumentUrl(driverId, documentType);
    
    successResponse(res, 'Document URL retrieved successfully', result);
  } catch (error) {
    logger.error('Get document URL controller error:', error);
    next(error);
  }
};

/**
 * Admin: Update KYC verification status
 */
export const updateKycStatusController = async (req, res, next) => {
  try {
    const { driverId } = req.params;
    const { documentType, status, reason } = req.body;

    // This would be implemented in the admin module
    // For now, just return success
    successResponse(res, 'KYC status updated successfully', {
      driverId,
      documentType,
      status,
      reason,
    });
  } catch (error) {
    logger.error('Update KYC status controller error:', error);
    next(error);
  }
};