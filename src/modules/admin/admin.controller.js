import {
  getDashboardStats,
  getAllUsers,
  getUserDetails,
  deleteUser,
  getAllDrivers,
  getDriverDetails,
  getPendingKycDrivers,
  getDriverDocuments,
  approveKycDocument,
  rejectKycDocument,
  getAllOrders,
  getOrderDetails,
  updateOrderStatus,
} from './admin.service.js';
import { successResponse, errorResponse } from '../../shared/utils/response.js';
import { logger } from '../../shared/utils/logger.js';
import { ValidationError } from '../../shared/errors/index.js';

/**
 * Get dashboard statistics
 */
export const getDashboardStatsController = async (req, res, next) => {
  try {
    const result = await getDashboardStats();
    
    successResponse(res, 'Dashboard statistics retrieved successfully', result);
  } catch (error) {
    logger.error('Get dashboard stats controller error:', error);
    next(error);
  }
};

/**
 * Get all users
 */
export const getAllUsersController = async (req, res, next) => {
  try {
    const { page, limit, search, role, status } = req.query;

    const filters = {
      search,
      role,
      status,
    };

    const pagination = {
      page: page ? parseInt(page) : 1,
      limit: limit ? parseInt(limit) : 20,
    };

    const result = await getAllUsers(filters, pagination);
    
    successResponse(res, 'Users retrieved successfully', result);
  } catch (error) {
    logger.error('Get all users controller error:', error);
    next(error);
  }
};

/**
 * Get user details
 */
export const getUserDetailsController = async (req, res, next) => {
  try {
    const { userId } = req.params;

    const result = await getUserDetails(userId);
    
    successResponse(res, 'User details retrieved successfully', result);
  } catch (error) {
    logger.error('Get user details controller error:', error);
    next(error);
  }
};

/**
 * Delete user
 */
export const deleteUserController = async (req, res, next) => {
  try {
    const { userId } = req.params;

    const result = await deleteUser(userId);
    
    successResponse(res, 'User deleted successfully', result);
  } catch (error) {
    logger.error('Delete user controller error:', error);
    next(error);
  }
};

/**
 * Get all drivers
 */
export const getAllDriversController = async (req, res, next) => {
  try {
    const { page, limit, kycStatus, status, search } = req.query;

    const filters = {
      kycStatus,
      status,
      search,
    };

    const pagination = {
      page: page ? parseInt(page) : 1,
      limit: limit ? parseInt(limit) : 20,
    };

    const result = await getAllDrivers(filters, pagination);
    
    successResponse(res, 'Drivers retrieved successfully', result);
  } catch (error) {
    logger.error('Get all drivers controller error:', error);
    next(error);
  }
};

/**
 * Get driver details
 */
export const getDriverDetailsController = async (req, res, next) => {
  try {
    const { driverId } = req.params;

    const result = await getDriverDetails(driverId);
    
    successResponse(res, 'Driver details retrieved successfully', result);
  } catch (error) {
    logger.error('Get driver details controller error:', error);
    next(error);
  }
};

/**
 * Get pending KYC drivers
 */
export const getPendingKycDriversController = async (req, res, next) => {
  try {
    const { page, limit } = req.query;

    const pagination = {
      page: page ? parseInt(page) : 1,
      limit: limit ? parseInt(limit) : 20,
    };

    const result = await getPendingKycDrivers(pagination);
    
    successResponse(res, 'Pending KYC drivers retrieved successfully', result);
  } catch (error) {
    logger.error('Get pending KYC drivers controller error:', error);
    next(error);
  }
};

/**
 * Get driver documents
 */
export const getDriverDocumentsController = async (req, res, next) => {
  try {
    const { driverId } = req.params;

    const result = await getDriverDocuments(driverId);
    
    successResponse(res, 'Driver documents retrieved successfully', result);
  } catch (error) {
    logger.error('Get driver documents controller error:', error);
    next(error);
  }
};

/**
 * Approve KYC document
 */
export const approveKycDocumentController = async (req, res, next) => {
  try {
    const adminId = req.user.id;
    const { driverId, documentType } = req.params;

    const result = await approveKycDocument(driverId, documentType, adminId);
    
    successResponse(res, 'KYC document approved successfully', result);
  } catch (error) {
    logger.error('Approve KYC document controller error:', error);
    next(error);
  }
};

/**
 * Reject KYC document
 */
export const rejectKycDocumentController = async (req, res, next) => {
  try {
    const adminId = req.user.id;
    const { driverId, documentType } = req.params;
    const { reason } = req.body;

    const result = await rejectKycDocument(driverId, documentType, reason, adminId);
    
    successResponse(res, 'KYC document rejected successfully', result);
  } catch (error) {
    logger.error('Reject KYC document controller error:', error);
    next(error);
  }
};

/**
 * Get all orders
 */
export const getAllOrdersController = async (req, res, next) => {
  try {
    const { page, limit, status, driverId, userId, search, startDate, endDate } = req.query;

    const filters = {
      status,
      driverId,
      userId,
      search,
      startDate,
      endDate,
    };

    const pagination = {
      page: page ? parseInt(page) : 1,
      limit: limit ? parseInt(limit) : 20,
    };

    const result = await getAllOrders(filters, pagination);
    
    successResponse(res, 'Orders retrieved successfully', result);
  } catch (error) {
    logger.error('Get all orders controller error:', error);
    next(error);
  }
};

/**
 * Get order details
 */
export const getOrderDetailsController = async (req, res, next) => {
  try {
    const { orderId } = req.params;

    const result = await getOrderDetails(orderId);
    
    successResponse(res, 'Order details retrieved successfully', result);
  } catch (error) {
    logger.error('Get order details controller error:', error);
    next(error);
  }
};

/**
 * Update order status
 */
export const updateOrderStatusController = async (req, res, next) => {
  try {
    const adminId = req.user.id;
    const { orderId } = req.params;
    const { status, notes } = req.body;

    const result = await updateOrderStatus(orderId, status, adminId, notes);
    
    successResponse(res, 'Order status updated successfully', result);
  } catch (error) {
    logger.error('Update order status controller error:', error);
    next(error);
  }
};

/**
 * Send notification to users
 */
export const sendNotificationController = async (req, res, next) => {
  try {
    const { userId, title, body, type, channels, data } = req.body;

    // Import notification service dynamically to avoid circular dependency
    const { sendNotification } = await import('../notification/notification.service.js');
    
    const notification = {
      title,
      body,
      type: type || 'ADMIN_NOTIFICATION',
      data: data || {},
    };

    const result = await sendNotification(userId, notification, channels, true);
    
    successResponse(res, 'Notification sent successfully', result);
  } catch (error) {
    logger.error('Send notification controller error:', error);
    next(error);
  }
};

/**
 * Get system statistics
 */
export const getSystemStatsController = async (req, res, next) => {
  try {
    // This would fetch comprehensive system statistics
    // For now, return mock data
    const stats = {
      system: {
        uptime: process.uptime(),
        memoryUsage: process.memoryUsage(),
        nodeVersion: process.version,
        platform: process.platform,
      },
      database: {
        totalUsers: 0,
        totalDrivers: 0,
        totalOrders: 0,
        totalRevenue: 0,
      },
      performance: {
        averageResponseTime: 0,
        errorRate: 0,
        uptimePercentage: 99.9,
      },
    };
    
    successResponse(res, 'System statistics retrieved successfully', stats);
  } catch (error) {
    logger.error('Get system stats controller error:', error);
    next(error);
  }
};

/**
 * Export data
 */
export const exportDataController = async (req, res, next) => {
  try {
    const { type, startDate, endDate } = req.query;

    // This would generate and export data based on type
    // Types could be: users, drivers, orders, revenue, etc.
    
    // For now, just return a success message
    const result = {
      type,
      startDate,
      endDate,
      downloadUrl: `/exports/${type}_${Date.now()}.csv`, // Mock URL
    };
    
    successResponse(res, 'Data export initiated', result);
  } catch (error) {
    logger.error('Export data controller error:', error);
    next(error);
  }
};