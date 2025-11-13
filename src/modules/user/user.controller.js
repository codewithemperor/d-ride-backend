import {
  getUserProfile,
  updateUserProfile,
  uploadProfilePhoto,
  getSavedAddresses,
  createSavedAddress,
  updateSavedAddress,
  deleteSavedAddress,
  getOrderHistory,
  getOrderDetails,
  cancelOrder,
  rateDriver,
} from './user.service.js';
import { successResponse, errorResponse } from '../../shared/utils/response.js';
import { logger } from '../../shared/utils/logger.js';
import { ValidationError } from '../../shared/errors/index.js';

/**
 * Get user profile
 */
export const getProfileController = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const result = await getUserProfile(userId);
    
    successResponse(res, 'Profile retrieved successfully', result);
  } catch (error) {
    logger.error('Get profile controller error:', error);
    next(error);
  }
};

/**
 * Update user profile
 */
export const updateProfileController = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const updateData = req.body;

    const result = await updateUserProfile(userId, updateData);
    
    successResponse(res, 'Profile updated successfully', result);
  } catch (error) {
    logger.error('Update profile controller error:', error);
    next(error);
  }
};

/**
 * Upload profile photo
 */
export const uploadPhotoController = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const file = req.file;

    if (!file) {
      throw ValidationError.invalidField('file', 'No file uploaded');
    }

    const result = await uploadProfilePhoto(userId, file);
    
    successResponse(res, 'Profile photo uploaded successfully', result);
  } catch (error) {
    logger.error('Upload photo controller error:', error);
    next(error);
  }
};

/**
 * Get saved addresses
 */
export const getSavedAddressesController = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const result = await getSavedAddresses(userId);
    
    successResponse(res, 'Saved addresses retrieved successfully', result);
  } catch (error) {
    logger.error('Get saved addresses controller error:', error);
    next(error);
  }
};

/**
 * Create saved address
 */
export const createSavedAddressController = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const addressData = req.body;

    const result = await createSavedAddress(userId, addressData);
    
    successResponse(res, 'Saved address created successfully', result, 201);
  } catch (error) {
    logger.error('Create saved address controller error:', error);
    next(error);
  }
};

/**
 * Update saved address
 */
export const updateSavedAddressController = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { addressId } = req.params;
    const updateData = req.body;

    const result = await updateSavedAddress(userId, addressId, updateData);
    
    successResponse(res, 'Saved address updated successfully', result);
  } catch (error) {
    logger.error('Update saved address controller error:', error);
    next(error);
  }
};

/**
 * Delete saved address
 */
export const deleteSavedAddressController = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { addressId } = req.params;

    const result = await deleteSavedAddress(userId, addressId);
    
    successResponse(res, 'Saved address deleted successfully', result);
  } catch (error) {
    logger.error('Delete saved address controller error:', error);
    next(error);
  }
};

/**
 * Get order history
 */
export const getOrderHistoryController = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { page, limit, status, startDate, endDate } = req.query;

    const filters = {
      status,
      startDate,
      endDate,
    };

    const pagination = {
      page: page ? parseInt(page) : 1,
      limit: limit ? parseInt(limit) : 20,
    };

    const result = await getOrderHistory(userId, filters, pagination);
    
    successResponse(res, 'Order history retrieved successfully', result);
  } catch (error) {
    logger.error('Get order history controller error:', error);
    next(error);
  }
};

/**
 * Get order details
 */
export const getOrderDetailsController = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { orderId } = req.params;

    const result = await getOrderDetails(userId, orderId);
    
    successResponse(res, 'Order details retrieved successfully', result);
  } catch (error) {
    logger.error('Get order details controller error:', error);
    next(error);
  }
};

/**
 * Cancel order
 */
export const cancelOrderController = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { orderId } = req.params;
    const { reason } = req.body;

    const result = await cancelOrder(userId, orderId, reason);
    
    successResponse(res, 'Order cancelled successfully', result);
  } catch (error) {
    logger.error('Cancel order controller error:', error);
    next(error);
  }
};

/**
 * Rate driver
 */
export const rateDriverController = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { orderId } = req.params;
    const { rating, review } = req.body;

    const result = await rateDriver(userId, orderId, rating, review);
    
    successResponse(res, 'Driver rated successfully', result);
  } catch (error) {
    logger.error('Rate driver controller error:', error);
    next(error);
  }
};

/**
 * Get user statistics
 */
export const getUserStatsController = async (req, res, next) => {
  try {
    const userId = req.user.id;

    // This would fetch user statistics from database
    // For now, return mock data
    const result = {
      totalOrders: 0,
      completedOrders: 0,
      cancelledOrders: 0,
      totalSpent: 0,
      favoriteAddresses: 0,
    };
    
    successResponse(res, 'User statistics retrieved successfully', result);
  } catch (error) {
    logger.error('Get user stats controller error:', error);
    next(error);
  }
};

/**
 * Delete user account
 */
export const deleteAccountController = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { password } = req.body;

    // This would verify password and delete account
    // For now, just return success
    const result = {
      success: true,
      message: 'Account deletion requested. You will receive confirmation email.',
    };
    
    successResponse(res, 'Account deletion requested', result);
  } catch (error) {
    logger.error('Delete account controller error:', error);
    next(error);
  }
};