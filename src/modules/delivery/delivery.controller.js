import {
  estimateFare,
  createDelivery,
  acceptDelivery,
  rejectDelivery,
  updateDeliveryStatus,
  completeDelivery,
  getActiveDelivery,
  trackDelivery,
  getUserOrders,
  confirmPayment,
} from './delivery.service.js';
import { deliveryValidators } from './delivery.validator.js';
import { successResponse, errorResponse, validationErrorResponse, paginatedResponse } from '../../shared/utils/response.js';
import { createPagination } from '../../shared/utils/response.js';
import { logger } from '../../shared/utils/logger.js';

/**
 * Estimate fare controller
 */
export const estimateFareController = async (req, res, next) => {
  try {
    const { error, value } = deliveryValidators.estimateFareSchema.validate(req.body);
    
    if (error) {
      return validationErrorResponse(res, error.details);
    }

    const result = await estimateFare(
      value.pickupCoords,
      value.dropoffCoords,
      value.packageDetails
    );

    return successResponse(
      res,
      'Fare estimated successfully',
      result
    );
  } catch (error) {
    logger.error('Estimate fare controller error:', error);
    next(error);
  }
};

/**
 * Create delivery controller
 */
export const createDeliveryController = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { error, value } = deliveryValidators.createDeliverySchema.validate(req.body);
    
    if (error) {
      return validationErrorResponse(res, error.details);
    }

    const delivery = await createDelivery(userId, value);

    return successResponse(
      res,
      'Delivery created successfully',
      delivery,
      201
    );
  } catch (error) {
    logger.error('Create delivery controller error:', error);
    next(error);
  }
};

/**
 * Accept delivery controller
 */
export const acceptDeliveryController = async (req, res, next) => {
  try {
    const driverId = req.user.userId;
    const deliveryId = req.params.deliveryId;

    const delivery = await acceptDelivery(driverId, deliveryId);

    return successResponse(
      res,
      'Delivery accepted successfully',
      delivery
    );
  } catch (error) {
    logger.error('Accept delivery controller error:', error);
    next(error);
  }
};

/**
 * Reject delivery controller
 */
export const rejectDeliveryController = async (req, res, next) => {
  try {
    const driverId = req.user.userId;
    const deliveryId = req.params.deliveryId;

    const result = await rejectDelivery(driverId, deliveryId);

    return successResponse(
      res,
      result.message
    );
  } catch (error) {
    logger.error('Reject delivery controller error:', error);
    next(error);
  }
};

/**
 * Update delivery status controller
 */
export const updateStatusController = async (req, res, next) => {
  try {
    const driverId = req.user.userId;
    const deliveryId = req.params.deliveryId;
    const { error, value } = deliveryValidators.updateStatusSchema.validate(req.body);
    
    if (error) {
      return validationErrorResponse(res, error.details);
    }

    const delivery = await updateDeliveryStatus(
      deliveryId,
      value.status,
      driverId,
      value.notes
    );

    return successResponse(
      res,
      'Delivery status updated successfully',
      delivery
    );
  } catch (error) {
    logger.error('Update delivery status controller error:', error);
    next(error);
  }
};

/**
 * Complete delivery controller
 */
export const completeDeliveryController = async (req, res, next) => {
  try {
    const driverId = req.user.userId;
    const deliveryId = req.params.deliveryId;

    const delivery = await completeDelivery(deliveryId, driverId);

    return successResponse(
      res,
      'Delivery completed successfully',
      delivery
    );
  } catch (error) {
    logger.error('Complete delivery controller error:', error);
    next(error);
  }
};

/**
 * Get active delivery controller
 */
export const getActiveDeliveryController = async (req, res, next) => {
  try {
    const driverId = req.user.userId;

    const activeDelivery = await getActiveDelivery(driverId);

    if (!activeDelivery) {
      return successResponse(
        res,
        'No active delivery',
        null
      );
    }

    return successResponse(
      res,
      'Active delivery retrieved',
      activeDelivery
    );
  } catch (error) {
    logger.error('Get active delivery controller error:', error);
    next(error);
  }
};

/**
 * Track delivery controller
 */
export const trackDeliveryController = async (req, res, next) => {
  try {
    const deliveryId = req.params.deliveryId;

    const trackingData = await trackDelivery(deliveryId);

    return successResponse(
      res,
      'Delivery tracking data retrieved',
      trackingData
    );
  } catch (error) {
    logger.error('Track delivery controller error:', error);
    next(error);
  }
};

/**
 * Get user orders controller
 */
export const getUserOrdersController = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { page = 1, limit = 20 } = req.query;

    const result = await getUserOrders(userId, { page, limit });

    return paginatedResponse(
      res,
      'User orders retrieved successfully',
      result.orders,
      result.pagination
    );
  } catch (error) {
    logger.error('Get user orders controller error:', error);
    next(error);
  }
};

/**
 * Confirm payment controller
 */
export const confirmPaymentController = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const deliveryId = req.params.deliveryId;

    const delivery = await confirmPayment(deliveryId, userId);

    return successResponse(
      res,
      'Payment confirmed successfully',
      delivery
    );
  } catch (error) {
    logger.error('Confirm payment controller error:', error);
    next(error);
  }
};