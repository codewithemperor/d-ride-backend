import { prisma } from '../../config/database.js';
import { logger } from '../../shared/utils/logger.js';
import { ValidationError, NotFoundError } from '../../shared/errors/index.js';
import { DRIVER_STATUS, KYC_STATUS, ORDER_STATUS, DISPUTE_STATUS } from '../../config/constants.js';
import { notifyKycStatus } from '../notification/notification.service.js';

/**
 * Get dashboard statistics
 * @returns {Promise<Object>} Dashboard stats
 */
export const getDashboardStats = async () => {
  try {
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    // Get user counts
    const [totalUsers, totalDrivers, activeDrivers, pendingKyc] = await Promise.all([
      prisma.user.count({
        where: {
          role: 'USER',
          isDeleted: false,
        },
      }),
      prisma.user.count({
        where: {
          role: 'DRIVER',
          isDeleted: false,
        },
      }),
      prisma.driver.count({
        where: {
          status: { in: [DRIVER_STATUS.ONLINE, DRIVER_STATUS.BUSY] },
          user: { isDeleted: false },
        },
      }),
      prisma.driver.count({
        where: {
          overallKycStatus: KYC_STATUS.PENDING,
          user: { isDeleted: false },
        },
      }),
    ]);

    // Get order statistics
    const [todayOrders, todayRevenue, completedOrdersToday, openDisputes] = await Promise.all([
      prisma.delivery.count({
        where: {
          requestedAt: { gte: startOfDay },
        },
      }),
      prisma.delivery.aggregate({
        where: {
          status: ORDER_STATUS.COMPLETED,
          completedAt: { gte: startOfDay },
        },
        _sum: {
          estimatedFare: true,
        },
      }),
      prisma.delivery.count({
        where: {
          status: ORDER_STATUS.COMPLETED,
          completedAt: { gte: startOfDay },
        },
      }),
      prisma.dispute.count({
        where: {
          status: DISPUTE_STATUS.OPEN,
        },
      }),
    ]);

    // Get weekly stats
    const weeklyOrders = await prisma.delivery.count({
      where: {
        requestedAt: { gte: startOfWeek },
      },
    });

    // Get monthly stats
    const monthlyRevenue = await prisma.delivery.aggregate({
      where: {
        status: ORDER_STATUS.COMPLETED,
        completedAt: { gte: startOfMonth },
      },
      _sum: {
        estimatedFare: true,
      },
    });

    const stats = {
      users: {
        total: totalUsers,
        totalDrivers,
        activeDrivers,
        pendingKyc,
      },
      orders: {
        today: todayOrders,
        weekly: weeklyOrders,
        completedToday: completedOrdersToday,
      },
      revenue: {
        today: todayRevenue._sum.estimatedFare || 0,
        monthly: monthlyRevenue._sum.estimatedFare || 0,
      },
      disputes: {
        open: openDisputes,
      },
      growth: {
        userGrowth: 0, // Would calculate from previous period
        orderGrowth: 0, // Would calculate from previous period
      },
    };

    return {
      success: true,
      stats,
    };
  } catch (error) {
    logger.error('Get dashboard stats error:', error);
    throw error;
  }
};

/**
 * Get all users with filters
 * @param {Object} filters - Filter options
 * @param {Object} pagination - Pagination options
 * @returns {Promise<Object>} Users list
 */
export const getAllUsers = async (filters = {}, pagination = {}) => {
  try {
    const { page = 1, limit = 20 } = pagination;
    const { search, role, status } = filters;
    const skip = (page - 1) * limit;

    const where = { isDeleted: false };

    // Apply filters
    if (role) {
      where.role = role;
    }

    if (status) {
      if (status === 'ACTIVE') {
        where.isActive = true;
      } else if (status === 'INACTIVE') {
        where.isActive = false;
      } else if (status === 'DELETED') {
        where.isDeleted = true;
      }
    }

    if (search) {
      where.OR = [
        {
          fullName: {
            contains: search,
            mode: 'insensitive',
          },
        },
        {
          email: {
            contains: search,
            mode: 'insensitive',
          },
        },
        {
          phone: {
            contains: search,
            mode: 'insensitive',
          },
        },
      ];
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: {
          id: true,
          email: true,
          phone: true,
          role: true,
          fullName: true,
          profilePicture: true,
          locationState: true,
          isActive: true,
          isDeleted: true,
          createdAt: true,
          lastLoginAt: true,
          _count: {
            deliveries: {
              where: { customerUserId: { not: null } },
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
        skip,
        take: limit,
      }),
      prisma.user.count({ where }),
    ]);

    return {
      success: true,
      users,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  } catch (error) {
    logger.error('Get all users error:', error);
    throw error;
  }
};

/**
 * Get user details
 * @param {string} userId - User ID
 * @returns {Promise<Object>} User details
 */
export const getUserDetails = async (userId) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        phone: true,
        role: true,
        fullName: true,
        profilePicture: true,
        locationState: true,
        isActive: true,
        isDeleted: true,
        createdAt: true,
        updatedAt: true,
        lastLoginAt: true,
        // Exclude password
        driver: {
          include: {
            user: {
              select: {
                id: true,
                fullName: true,
                email: true,
              },
            },
          },
        },
        _count: {
          deliveries: {
            where: { customerUserId: userId },
          },
          disputesRaised: {
            where: { raisedByUserId: userId },
          },
        },
      },
    });

    if (!user) {
      throw NotFoundError.resourceNotFound('User');
    }

    return {
      success: true,
      user,
    };
  } catch (error) {
    logger.error('Get user details error:', error);
    throw error;
  }
};

/**
 * Delete user (soft delete)
 * @param {string} userId - User ID
 * @returns {Promise<Object>} Success result
 */
export const deleteUser = async (userId) => {
  try {
    // Get user details first
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        driver: true,
      },
    });

    if (!user) {
      throw NotFoundError.resourceNotFound('User');
    }

    if (user.role === 'ADMIN') {
      throw ValidationError.invalidField('userId', 'Cannot delete admin users');
    }

    // Soft delete user
    await prisma.user.update({
      where: { id: userId },
      data: {
        isDeleted: true,
        isActive: false,
        deletedAt: new Date(),
      },
    });

    // If driver, update status to OFFLINE
    if (user.driver) {
      await prisma.driver.update({
        where: { userId },
        data: {
          status: DRIVER_STATUS.OFFLINE,
          isAvailable: false,
        },
      });
    }

    // Invalidate all device tokens
    await prisma.deviceToken.updateMany({
      where: { userId },
      data: {
        isActive: false,
      },
    });

    logger.info(`User ${userId} deleted by admin`);

    return {
      success: true,
      message: 'User deleted successfully',
    };
  } catch (error) {
    logger.error('Delete user error:', error);
    throw error;
  }
};

/**
 * Get all drivers with filters
 * @param {Object} filters - Filter options
 * @param {Object} pagination - Pagination options
 * @returns {Promise<Object>} Drivers list
 */
export const getAllDrivers = async (filters = {}, pagination = {}) => {
  try {
    const { page = 1, limit = 20 } = pagination;
    const { kycStatus, status, search } = filters;
    const skip = (page - 1) * limit;

    const where = {
      user: {
        isDeleted: false,
      },
    };

    // Apply filters
    if (kycStatus) {
      where.overallKycStatus = kycStatus;
    }

    if (status) {
      where.status = status;
    }

    if (search) {
      where.user.OR = [
        {
          fullName: {
            contains: search,
            mode: 'insensitive',
          },
        },
        {
          email: {
            contains: search,
            mode: 'insensitive',
          },
        },
        {
          phone: {
            contains: search,
            mode: 'insensitive',
          },
        },
      ];
    }

    const [drivers, total] = await Promise.all([
      prisma.driver.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              email: true,
              phone: true,
              fullName: true,
              profilePicture: true,
              isActive: true,
              createdAt: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
        skip,
        take: limit,
      }),
      prisma.driver.count({ where }),
    ]);

    return {
      success: true,
      drivers,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  } catch (error) {
    logger.error('Get all drivers error:', error);
    throw error;
  }
};

/**
 * Get driver details
 * @param {string} driverId - Driver ID
 * @returns {Promise<Object>} Driver details
 */
export const getDriverDetails = async (driverId) => {
  try {
    const driver = await prisma.driver.findUnique({
      where: { id: driverId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            phone: true,
            fullName: true,
            profilePicture: true,
            isActive: true,
            createdAt: true,
          },
        },
        _count: {
          deliveries: true,
        },
      },
    });

    if (!driver) {
      throw NotFoundError.resourceNotFound('Driver');
    }

    // Get recent deliveries
    const recentDeliveries = await prisma.delivery.findMany({
      where: {
        driverId,
        status: { in: [ORDER_STATUS.COMPLETED, ORDER_STATUS.DELIVERED] },
      },
      include: {
        customer: {
          select: {
            fullName: true,
            phone: true,
          },
        },
      },
      orderBy: {
        completedAt: 'desc',
      },
      take: 10,
    });

    const driverDetails = {
      ...driver,
      recentDeliveries,
    };

    return {
      success: true,
      driver: driverDetails,
    };
  } catch (error) {
    logger.error('Get driver details error:', error);
    throw error;
  }
};

/**
 * Get drivers with pending KYC
 * @param {Object} pagination - Pagination options
 * @returns {Promise<Object>} Pending KYC drivers
 */
export const getPendingKycDrivers = async (pagination = {}) => {
  try {
    const { page = 1, limit = 20 } = pagination;
    const skip = (page - 1) * limit;

    const where = {
      overallKycStatus: KYC_STATUS.PENDING,
      user: {
        isDeleted: false,
      },
    };

    const [drivers, total] = await Promise.all([
      prisma.driver.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              email: true,
              phone: true,
              fullName: true,
              profilePicture: true,
              createdAt: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
        skip,
        take: limit,
      }),
      prisma.driver.count({ where }),
    ]);

    return {
      success: true,
      drivers,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  } catch (error) {
    logger.error('Get pending KYC drivers error:', error);
    throw error;
  }
};

/**
 * Get driver documents
 * @param {string} driverId - Driver ID
 * @returns {Promise<Object>} Driver documents
 */
export const getDriverDocuments = async (driverId) => {
  try {
    const driver = await prisma.driver.findUnique({
      where: { id: driverId },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
      },
    });

    if (!driver) {
      throw NotFoundError.resourceNotFound('Driver');
    }

    const documents = {
      nationalId: {
        url: driver.nationalIdUrl,
        status: driver.nationalIdStatus,
      },
      driversLicense: {
        url: driver.licenseUrl,
        status: driver.licenseStatus,
      },
      vehicleRegistration: {
        url: driver.vehicleRegistrationUrl,
        status: driver.vehicleRegStatus,
      },
      overall: {
        status: driver.overallKycStatus,
      },
      vehicle: {
        type: driver.vehicleType,
        model: driver.vehicleModel,
        plateNumber: driver.plateNumber,
      },
    };

    return {
      success: true,
      driver: {
        ...driver.user,
        documents,
      },
    };
  } catch (error) {
    logger.error('Get driver documents error:', error);
    throw error;
  }
};

/**
 * Approve KYC document
 * @param {string} driverId - Driver ID
 * @param {string} documentType - Document type
 * @param {string} adminId - Admin ID
 * @returns {Promise<Object>} Updated driver
 */
export const approveKycDocument = async (driverId, documentType, adminId) => {
  try {
    const driver = await prisma.driver.findUnique({
      where: { id: driverId },
    });

    if (!driver) {
      throw NotFoundError.resourceNotFound('Driver');
    }

    // Update document status to VERIFIED
    const updateData = {};
    switch (documentType) {
      case 'nationalId':
        updateData.nationalIdStatus = 'VERIFIED';
        break;
      case 'driversLicense':
        updateData.licenseStatus = 'VERIFIED';
        break;
      case 'vehicleReg':
        updateData.vehicleRegStatus = 'VERIFIED';
        break;
      default:
        throw ValidationError.invalidField('documentType', 'Invalid document type');
    }

    await prisma.driver.update({
      where: { id: driverId },
      data: updateData,
    });

    // Check if all documents are now verified
    const updatedDriver = await prisma.driver.findUnique({
      where: { id: driverId },
    });

    const allVerified = 
      updatedDriver.nationalIdStatus === 'VERIFIED' &&
      updatedDriver.licenseStatus === 'VERIFIED' &&
      updatedDriver.vehicleRegStatus === 'VERIFIED';

    if (allVerified) {
      await prisma.driver.update({
        where: { id: driverId },
        data: { overallKycStatus: 'APPROVED' },
      });

      // Notify driver of approval
      await notifyKycStatus(driver.userId, 'APPROVED');
    }

    logger.info(`KYC document ${documentType} approved for driver ${driverId} by admin ${adminId}`);

    return {
      success: true,
      documentType,
      status: 'VERIFIED',
      allVerified,
    };
  } catch (error) {
    logger.error('Approve KYC document error:', error);
    throw error;
  }
};

/**
 * Reject KYC document
 * @param {string} driverId - Driver ID
 * @param {string} documentType - Document type
 * @param {string} reason - Rejection reason
 * @param {string} adminId - Admin ID
 * @returns {Promise<Object>} Updated driver
 */
export const rejectKycDocument = async (driverId, documentType, reason, adminId) => {
  try {
    const driver = await prisma.driver.findUnique({
      where: { id: driverId },
    });

    if (!driver) {
      throw NotFoundError.resourceNotFound('Driver');
    }

    // Update document status to REJECTED
    const updateData = {};
    switch (documentType) {
      case 'nationalId':
        updateData.nationalIdStatus = 'REJECTED';
        break;
      case 'driversLicense':
        updateData.licenseStatus = 'REJECTED';
        break;
      case 'vehicleReg':
        updateData.vehicleRegStatus = 'REJECTED';
        break;
      default:
        throw ValidationError.invalidField('documentType', 'Invalid document type');
    }

    await prisma.driver.update({
      where: { id: driverId },
      data: {
        ...updateData,
        overallKycStatus: 'REJECTED',
      },
    });

    // Notify driver of rejection
    await notifyKycStatus(driver.userId, 'REJECTED', reason);

    logger.info(`KYC document ${documentType} rejected for driver ${driverId} by admin ${adminId}. Reason: ${reason}`);

    return {
      success: true,
      documentType,
      status: 'REJECTED',
      reason,
    };
  } catch (error) {
    logger.error('Reject KYC document error:', error);
    throw error;
  }
};

/**
 * Get all orders with filters
 * @param {Object} filters - Filter options
 * @param {Object} pagination - Pagination options
 * @returns {Promise<Object>} Orders list
 */
export const getAllOrders = async (filters = {}, pagination = {}) => {
  try {
    const { page = 1, limit = 20 } = pagination;
    const { status, driverId, userId, search, startDate, endDate } = filters;
    const skip = (page - 1) * limit;

    const where = {};

    // Apply filters
    if (status) {
      where.status = status;
    }

    if (driverId) {
      where.driverId = driverId;
    }

    if (userId) {
      where.customerUserId = userId;
    }

    if (search) {
      where.OR = [
        {
          id: {
            contains: search,
            mode: 'insensitive',
          },
        },
        {
          receiverPhone: {
            contains: search,
            mode: 'insensitive',
          },
        },
      ];
    }

    if (startDate || endDate) {
      where.requestedAt = {};
      if (startDate) {
        where.requestedAt.gte = new Date(startDate);
      }
      if (endDate) {
        where.requestedAt.lte = new Date(endDate);
      }
    }

    const [orders, total] = await Promise.all([
      prisma.delivery.findMany({
        where,
        include: {
          customer: {
            select: {
              id: true,
              fullName: true,
              email: true,
              phone: true,
            },
          },
          driver: {
            include: {
              user: {
                select: {
                  id: true,
                  fullName: true,
                  email: true,
                  phone: true,
                },
              },
            },
          },
        },
        orderBy: {
          requestedAt: 'desc',
        },
        skip,
        take: limit,
      }),
      prisma.delivery.count({ where }),
    ]);

    return {
      success: true,
      orders,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  } catch (error) {
    logger.error('Get all orders error:', error);
    throw error;
  }
};

/**
 * Get order details
 * @param {string} orderId - Order ID
 * @returns {Promise<Object>} Order details
 */
export const getOrderDetails = async (orderId) => {
  try {
    const order = await prisma.delivery.findUnique({
      where: { id: orderId },
      include: {
        customer: {
          select: {
            id: true,
            fullName: true,
            email: true,
            phone: true,
          },
        },
        driver: {
          include: {
            user: {
              select: {
                id: true,
                fullName: true,
                email: true,
                phone: true,
              },
            },
          },
        },
        statusHistory: {
          orderBy: {
            timestamp: 'asc',
          },
        },
        dispute: true,
      },
    });

    if (!order) {
      throw NotFoundError.resourceNotFound('Order');
    }

    return {
      success: true,
      order,
    };
  } catch (error) {
    logger.error('Get order details error:', error);
    throw error;
  }
};

/**
 * Update order status (admin override)
 * @param {string} orderId - Order ID
 * @param {string} newStatus - New status
 * @param {string} adminId - Admin ID
 * @param {string} notes - Admin notes
 * @returns {Promise<Object>} Updated order
 */
export const updateOrderStatus = async (orderId, newStatus, adminId, notes = null) => {
  try {
    const order = await prisma.delivery.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      throw NotFoundError.resourceNotFound('Order');
    }

    // Update order status
    const updatedOrder = await prisma.delivery.update({
      where: { id: orderId },
      data: {
        status: newStatus,
        // Update timestamps based on status
        ...(newStatus === ORDER_STATUS.DRIVER_EN_ROUTE_TO_PICKUP && { acceptedAt: new Date() }),
        ...(newStatus === ORDER_STATUS.PACKAGE_PICKED_UP && { pickedUpAt: new Date() }),
        ...(newStatus === ORDER_STATUS.DELIVERED && { deliveredAt: new Date() }),
        ...(newStatus === ORDER_STATUS.COMPLETED && { completedAt: new Date() }),
      },
      include: {
        customer: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
        driver: {
          include: {
            user: {
              select: {
                id: true,
                fullName: true,
                email: true,
              },
            },
          },
        },
      },
    });

    // Create status history record
    await prisma.orderStatusHistory.create({
      data: {
        deliveryId: orderId,
        fromStatus: order.status,
        toStatus: newStatus,
        changedBy: adminId,
        notes,
      },
    });

    logger.info(`Order ${orderId} status updated to ${newStatus} by admin ${adminId}`);

    return {
      success: true,
      order: updatedOrder,
    };
  } catch (error) {
    logger.error('Update order status error:', error);
    throw error;
  }
};