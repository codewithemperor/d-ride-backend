import {
  getDriverProfile,
  updateDriverProfile,
  uploadProfilePhoto,
  updateVehicleDetails,
  getDashboard,
  getSavedAddresses,
  createSavedAddress,
  updateSavedAddress,
  deleteSavedAddress,
} from './driver.service.js';
import { driverValidators } from './driver.validator.js';
import { successResponse, errorResponse, validationErrorResponse } from '../../shared/utils/response.js';
import { logger } from '../../shared/utils/logger.js';

/**
 * Get driver profile controller
 */
export const getProfileController = async (req, res, next) => {
  try {
    const driverId = req.user.userId; // Assuming driverId is in JWT payload

    const profile = await getDriverProfile(driverId);

    return successResponse(
      res,
      'Driver profile retrieved successfully',
      profile
    );
  } catch (error) {
    logger.error('Get driver profile controller error:', error);
    next(error);
  }
};

/**
 * Update driver profile controller
 */
export const updateProfileController = async (req, res, next) => {
  try {
    const driverId = req.user.userId;
    const updateData = req.body;

    // Validate request body
    const { error, value } = driverValidators.updateProfileSchema.validate(updateData);
    
    if (error) {
      return validationErrorResponse(res, error.details);
    }

    const updatedProfile = await updateDriverProfile(driverId, value);

    return successResponse(
      res,
      'Driver profile updated successfully',
      updatedProfile
    );
  } catch (error) {
    logger.error('Update driver profile controller error:', error);
    next(error);
  }
};

/**
 * Upload profile photo controller
 */
export const uploadPhotoController = async (req, res, next) => {
  try {
    const driverId = req.user.userId;

    if (!req.file) {
      return errorResponse(res, 'No file uploaded', 400);
    }

    const updatedProfile = await uploadProfilePhoto(driverId, req.file.buffer);

    return successResponse(
      res,
      'Profile photo uploaded successfully',
      updatedProfile
    );
  } catch (error) {
    logger.error('Upload profile photo controller error:', error);
    next(error);
  }
};

/**
 * Update vehicle details controller
 */
export const updateVehicleController = async (req, res, next) => {
  try {
    const driverId = req.user.userId;
    const vehicleData = req.body;

    // Validate request body
    const { error, value } = driverValidators.vehicleDetailsSchema.validate(vehicleData);
    
    if (error) {
      return validationErrorResponse(res, error.details);
    }

    const updatedProfile = await updateVehicleDetails(driverId, value);

    return successResponse(
      res,
      'Vehicle details updated successfully',
      updatedProfile
    );
  } catch (error) {
    logger.error('Update vehicle details controller error:', error);
    next(error);
  }
};

/**
 * Get driver dashboard controller
 */
export const getDashboardController = async (req, res, next) => {
  try {
    const driverId = req.user.userId;

    const dashboard = await getDashboard(driverId);

    return successResponse(
      res,
      'Dashboard data retrieved successfully',
      dashboard
    );
  } catch (error) {
    logger.error('Get driver dashboard controller error:', error);
    next(error);
  }
};

/**
 * Get saved addresses controller
 */
export const getSavedAddressesController = async (req, res, next) => {
  try {
    const userId = req.user.userId;

    const addresses = await getSavedAddresses(userId);

    return successResponse(
      res,
      'Saved addresses retrieved successfully',
      addresses
    );
  } catch (error) {
    logger.error('Get saved addresses controller error:', error);
    next(error);
  }
};

/**
 * Create saved address controller
 */
export const createSavedAddressController = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const addressData = req.body;

    // Validate request body
    const { error, value } = driverValidators.savedAddressSchema.validate(addressData);
    
    if (error) {
      return validationErrorResponse(res, error.details);
    }

    const address = await createSavedAddress(userId, value);

    return successResponse(
      res,
      'Saved address created successfully',
      address,
      201
    );
  } catch (error) {
    logger.error('Create saved address controller error:', error);
    next(error);
  }
};

/**
 * Update saved address controller
 */
export const updateSavedAddressController = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const addressId = req.params.addressId;
    const updateData = req.body;

    // Validate request body
    const { error, value } = driverValidators.updateSavedAddressSchema.validate(updateData);
    
    if (error) {
      return validationErrorResponse(res, error.details);
    }

    const updatedAddress = await updateSavedAddress(userId, addressId, value);

    return successResponse(
      res,
      'Saved address updated successfully',
      updatedAddress
    );
  } catch (error) {
    logger.error('Update saved address controller error:', error);
    next(error);
  }
};

/**
 * Delete saved address controller
 */
export const deleteSavedAddressController = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const addressId = req.params.addressId;

    const result = await deleteSavedAddress(userId, addressId);

    return successResponse(
      res,
      result.message
    );
  } catch (error) {
    logger.error('Delete saved address controller error:', error);
    next(error);
  }
};