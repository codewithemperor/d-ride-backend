import {
  registerDevice,
  unregisterDevice,
  markAsRead,
  markAllAsRead,
  getNotificationHistory,
} from './notification.service.js';
import { successResponse, errorResponse } from '../../shared/utils/response.js';
import { logger } from '../../shared/utils/logger.js';
import { ValidationError } from '../../shared/errors/index.js';

/**
 * Register device token
 */
export const registerDeviceController = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { token, platform, deviceId } = req.body;

    const result = await registerDevice(userId, token, platform, deviceId);
    
    successResponse(res, 'Device registered successfully', result);
  } catch (error) {
    logger.error('Register device controller error:', error);
    next(error);
  }
};

/**
 * Unregister device token
 */
export const unregisterDeviceController = async (req, res, next) => {
  try {
    const { token } = req.body;

    const result = await unregisterDevice(token);
    
    successResponse(res, 'Device unregistered successfully', result);
  } catch (error) {
    logger.error('Unregister device controller error:', error);
    next(error);
  }
};

/**
 * Get notification history
 */
export const getNotificationHistoryController = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { page, limit, status, type } = req.query;

    const pagination = {
      page: page ? parseInt(page) : 1,
      limit: limit ? parseInt(limit) : 20,
      status,
      type,
    };

    const result = await getNotificationHistory(userId, pagination);
    
    successResponse(res, 'Notification history retrieved successfully', result);
  } catch (error) {
    logger.error('Get notification history controller error:', error);
    next(error);
  }
};

/**
 * Mark notification as read
 */
export const markAsReadController = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { notificationId } = req.params;

    const result = await markAsRead(notificationId, userId);
    
    successResponse(res, 'Notification marked as read', result);
  } catch (error) {
    logger.error('Mark notification as read controller error:', error);
    next(error);
  }
};

/**
 * Mark all notifications as read
 */
export const markAllAsReadController = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const result = await markAllAsRead(userId);
    
    successResponse(res, 'All notifications marked as read', result);
  } catch (error) {
    logger.error('Mark all notifications as read controller error:', error);
    next(error);
  }
};

/**
 * Get unread notification count
 */
export const getUnreadCountController = async (req, res, next) => {
  try {
    const userId = req.user.id;
    
    // This would use the getBadgeCount function from push.channel.js
    // For now, return a mock response
    const result = {
      unreadCount: 0,
    };
    
    successResponse(res, 'Unread count retrieved successfully', result);
  } catch (error) {
    logger.error('Get unread count controller error:', error);
    next(error);
  }
};

/**
 * Send test notification (for development/testing)
 */
export const sendTestNotificationController = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { title, body, data } = req.body;

    const notification = {
      type: 'TEST_NOTIFICATION',
      title,
      body,
      data: data || {},
    };

    // Import sendNotification dynamically to avoid circular dependency
    const { sendNotification } = await import('./notification.service.js');
    
    const result = await sendNotification(userId, notification, ['PUSH'], true);
    
    successResponse(res, 'Test notification sent', result);
  } catch (error) {
    logger.error('Send test notification controller error:', error);
    next(error);
  }
};

/**
 * Delete device token
 */
export const deleteDeviceController = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { deviceId } = req.params;

    // This would find and deactivate device by deviceId
    // For now, return success
    const result = {
      success: true,
      message: 'Device deleted successfully',
    };
    
    successResponse(res, 'Device deleted successfully', result);
  } catch (error) {
    logger.error('Delete device controller error:', error);
    next(error);
  }
};

/**
 * Get user's registered devices
 */
export const getUserDevicesController = async (req, res, next) => {
  try {
    const userId = req.user.id;

    // This would fetch all active devices for the user
    // For now, return empty array
    const result = {
      devices: [],
    };
    
    successResponse(res, 'User devices retrieved successfully', result);
  } catch (error) {
    logger.error('Get user devices controller error:', error);
    next(error);
  }
};