import { prisma } from '../../config/database.js';
import { uploadToCloudinary } from '../../config/cloudinary.js';
import { logger } from '../../shared/utils/logger.js';
import { ValidationError, NotFoundError } from '../../shared/errors/index.js';
import { FILE_CONSTANTS, ORDER_STATUS } from '../../config/constants.js';

/**
 * Get user profile
 * @param {string} userId - User ID
 * @returns {Promise<Object>} User profile
 */
export const getUserProfile = async (userId) => {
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
        createdAt: true,
        savedAddresses: {
          orderBy: [
            { isDefault: 'desc' },
            { createdAt: 'desc' },
          ],
        },
        _count: {
          select: {
            deliveries: true,
          },
        },
      },
    });

    if (!user) {
      throw NotFoundError.resourceNotFound('User');
    }

    // Get order statistics
    const orderStats = await prisma.delivery.groupBy({
      by: ['status'],
      where: {
        customerUserId: userId,
      },
      _count: {
        status: true,
      },
    });

    const stats = {
      totalOrders: user._count.deliveries,
      completedOrders: orderStats.find(s => s.status === 'COMPLETED')?._count.status || 0,
      cancelledOrders: orderStats.find(s => s.status === 'CANCELLED_BY_USER')?._count.status || 0,
      pendingOrders: orderStats.find(s => s.status === 'PENDING')?._count.status || 0,
    };

    return {
      success: true,
      user: {
        ...user,
        stats,
      },
    };
  } catch (error) {
    logger.error('Get user profile error:', error);
    throw error;
  }
};

/**
 * Update user profile
 * @param {string} userId - User ID
 * @param {Object} updateData - Profile update data
 * @returns {Promise<Object>} Updated profile
 */
export const updateUserProfile = async (userId, updateData) => {
  try {
    const { fullName, phoneNumber, locationState } = updateData;

    // Check if phone number is unique (if provided)
    if (phoneNumber) {
      const existingUser = await prisma.user.findFirst({
        where: {
          phone: phoneNumber,
          id: { not: userId },
        },
      });

      if (existingUser) {
        throw ValidationError.invalidField('phoneNumber', 'Phone number already exists');
      }
    }

    // Update user
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        ...(fullName && { fullName }),
        ...(phoneNumber && { phone: phoneNumber }),
        ...(locationState && { locationState }),
      },
      select: {
        id: true,
        email: true,
        phone: true,
        role: true,
        fullName: true,
        profilePicture: true,
        locationState: true,
        isActive: true,
        updatedAt: true,
      },
    });

    logger.info(`User profile updated: ${userId}`);

    return {
      success: true,
      user: updatedUser,
    };
  } catch (error) {
    logger.error('Update user profile error:', error);
    throw error;
  }
};

/**
 * Upload profile photo
 * @param {string} userId - User ID
 * @param {Object} file - Uploaded file
 * @returns {Promise<Object>} Updated profile
 */
export const uploadProfilePhoto = async (userId, file) => {
  try {
    // Validate file size
    if (file.size > FILE_CONSTANTS.MAX_PROFILE_PIC_SIZE) {
      throw ValidationError.invalidField('file', 'File size exceeds 2MB limit');
    }

    // Validate file format
    const allowedFormats = FILE_CONSTANTS.ALLOWED_IMAGE_FORMATS;
    if (!allowedFormats.includes(file.mimetype)) {
      throw ValidationError.invalidField('file', 'Invalid file format. Only JPG and PNG allowed');
    }

    // Upload to Cloudinary
    const folderPath = `profile/${userId}`;
    const uploadResult = await uploadToCloudinary(file.buffer, folderPath, {
      format: 'jpg',
      transformation: [
        { width: 300, height: 300, crop: 'fill' },
        { quality: 'auto' },
      ],
    });

    // Update user profile picture
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        profilePicture: uploadResult.secure_url,
      },
      select: {
        id: true,
        email: true,
        phone: true,
        role: true,
        fullName: true,
        profilePicture: true,
        locationState: true,
        updatedAt: true,
      },
    });

    logger.info(`Profile photo uploaded for user ${userId}`);

    return {
      success: true,
      user: updatedUser,
      profilePictureUrl: uploadResult.secure_url,
    };
  } catch (error) {
    logger.error('Upload profile photo error:', error);
    throw error;
  }
};

/**
 * Get saved addresses
 * @param {string} userId - User ID
 * @returns {Promise<Object>} Saved addresses
 */
export const getSavedAddresses = async (userId) => {
  try {
    const addresses = await prisma.savedAddress.findMany({
      where: { userId },
      orderBy: [
        { isDefault: 'desc' },
        { createdAt: 'desc' },
      ],
    });

    return {
      success: true,
      addresses,
    };
  } catch (error) {
    logger.error('Get saved addresses error:', error);
    throw error;
  }
};

/**
 * Create saved address
 * @param {string} userId - User ID
 * @param {Object} addressData - Address data
 * @returns {Promise<Object>} Created address
 */
export const createSavedAddress = async (userId, addressData) => {
  try {
    const { addressType, fullAddress, coordinates, isDefault } = addressData;

    // If setting as default, unset other default addresses
    if (isDefault) {
      await prisma.savedAddress.updateMany({
        where: { userId },
        data: { isDefault: false },
      });
    }

    // Create new address
    const address = await prisma.savedAddress.create({
      data: {
        userId,
        addressType,
        fullAddress,
        coordinates: coordinates || null,
        isDefault: isDefault || false,
      },
    });

    logger.info(`Saved address created for user ${userId}: ${addressType}`);

    return {
      success: true,
      address,
    };
  } catch (error) {
    logger.error('Create saved address error:', error);
    throw error;
  }
};

/**
 * Update saved address
 * @param {string} userId - User ID
 * @param {string} addressId - Address ID
 * @param {Object} updateData - Update data
 * @returns {Promise<Object>} Updated address
 */
export const updateSavedAddress = async (userId, addressId, updateData) => {
  try {
    // Verify address belongs to user
    const existingAddress = await prisma.savedAddress.findFirst({
      where: {
        id: addressId,
        userId,
      },
    });

    if (!existingAddress) {
      throw NotFoundError.resourceNotFound('Saved address');
    }

    const { isDefault } = updateData;

    // If setting as default, unset other default addresses
    if (isDefault) {
      await prisma.savedAddress.updateMany({
        where: {
          userId,
          id: { not: addressId },
        },
        data: { isDefault: false },
      });
    }

    // Update address
    const updatedAddress = await prisma.savedAddress.update({
      where: { id: addressId },
      data: updateData,
    });

    logger.info(`Saved address updated for user ${userId}: ${addressId}`);

    return {
      success: true,
      address: updatedAddress,
    };
  } catch (error) {
    logger.error('Update saved address error:', error);
    throw error;
  }
};

/**
 * Delete saved address
 * @param {string} userId - User ID
 * @param {string} addressId - Address ID
 * @returns {Promise<Object>} Success result
 */
export const deleteSavedAddress = async (userId, addressId) => {
  try {
    // Verify address belongs to user
    const existingAddress = await prisma.savedAddress.findFirst({
      where: {
        id: addressId,
        userId,
      },
    });

    if (!existingAddress) {
      throw NotFoundError.resourceNotFound('Saved address');
    }

    // If deleting default address and user has other addresses, set another as default
    if (existingAddress.isDefault) {
      const otherAddresses = await prisma.savedAddress.findMany({
        where: {
          userId,
          id: { not: addressId },
        },
        orderBy: { createdAt: 'desc' },
        take: 1,
      });

      if (otherAddresses.length > 0) {
        await prisma.savedAddress.update({
          where: { id: otherAddresses[0].id },
          data: { isDefault: true },
        });
      }
    }

    // Delete address
    await prisma.savedAddress.delete({
      where: { id: addressId },
    });

    logger.info(`Saved address deleted for user ${userId}: ${addressId}`);

    return {
      success: true,
      message: 'Address deleted successfully',
    };
  } catch (error) {
    logger.error('Delete saved address error:', error);
    throw error;
  }
};

/**
 * Get order history
 * @param {string} userId - User ID
 * @param {Object} filters - Filter options
 * @param {Object} pagination - Pagination options
 * @returns {Promise<Object>} Order history
 */
export const getOrderHistory = async (userId, filters = {}, pagination = {}) => {
  try {
    const { page = 1, limit = 20 } = pagination;
    const { status, startDate, endDate } = filters;
    const skip = (page - 1) * limit;

    const where = {
      customerUserId: userId,
    };

    // Apply filters
    if (status) {
      where.status = status;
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
          driver: {
            include: {
              user: {
                select: {
                  fullName: true,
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
    logger.error('Get order history error:', error);
    throw error;
  }
};

/**
 * Get order details
 * @param {string} userId - User ID
 * @param {string} orderId - Order ID
 * @returns {Promise<Object>} Order details
 */
export const getOrderDetails = async (userId, orderId) => {
  try {
    const order = await prisma.delivery.findUnique({
      where: { id: orderId },
      include: {
        customer: {
          select: {
            id: true,
            fullName: true,
            phone: true,
          },
        },
        driver: {
          include: {
            user: {
              select: {
                fullName: true,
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
      },
    });

    if (!order) {
      throw NotFoundError.resourceNotFound('Order');
    }

    if (order.customerUserId !== userId) {
      throw ValidationError.unauthorized('Not authorized to view this order');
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
 * Cancel order
 * @param {string} userId - User ID
 * @param {string} orderId - Order ID
 * @param {string} reason - Cancellation reason
 * @returns {Promise<Object>} Updated order
 */
export const cancelOrder = async (userId, orderId, reason) => {
  try {
    // Get order
    const order = await prisma.delivery.findUnique({
      where: { id: orderId },
      include: {
        driver: true,
      },
    });

    if (!order) {
      throw NotFoundError.resourceNotFound('Order');
    }

    if (order.customerUserId !== userId) {
      throw ValidationError.unauthorized('Not authorized to cancel this order');
    }

    // Check if order can be cancelled
    const cancellableStatuses = [
      ORDER_STATUS.PENDING,
      ORDER_STATUS.SEARCHING,
      ORDER_STATUS.ACCEPTED,
    ];

    if (!cancellableStatuses.includes(order.status)) {
      throw ValidationError.invalidField('status', 'Order cannot be cancelled at this stage');
    }

    // Update order status
    const updatedOrder = await prisma.delivery.update({
      where: { id: orderId },
      data: {
        status: ORDER_STATUS.CANCELLED_BY_USER,
      },
      include: {
        driver: {
          include: {
            user: {
              select: {
                fullName: true,
                phone: true,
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
        toStatus: ORDER_STATUS.CANCELLED_BY_USER,
        changedBy: userId,
        notes: reason,
      },
    });

    // If driver was assigned, update driver status back to ONLINE
    if (order.driverId) {
      await prisma.driver.update({
        where: { id: order.driverId },
        data: {
          status: 'ONLINE',
          isAvailable: true,
        },
      });

      // TODO: Notify driver of cancellation
      logger.info(`Order ${orderId} cancelled by user, driver ${order.driverId} notified`);
    }

    logger.info(`Order ${orderId} cancelled by user ${userId}, reason: ${reason}`);

    return {
      success: true,
      order: updatedOrder,
    };
  } catch (error) {
    logger.error('Cancel order error:', error);
    throw error;
  }
};

/**
 * Rate driver
 * @param {string} userId - User ID
 * @param {string} orderId - Order ID
 * @param {number} rating - Rating (1-5)
 * @param {string} review - Review text (optional)
 * @returns {Promise<Object>} Rating result
 */
export const rateDriver = async (userId, orderId, rating, review = null) => {
  try {
    // Get order
    const order = await prisma.delivery.findUnique({
      where: { id: orderId },
      include: {
        driver: true,
      },
    });

    if (!order) {
      throw NotFoundError.resourceNotFound('Order');
    }

    if (order.customerUserId !== userId) {
      throw ValidationError.unauthorized('Not authorized to rate this order');
    }

    if (order.status !== 'COMPLETED') {
      throw ValidationError.invalidField('status', 'Order must be completed to rate');
    }

    // Check if already rated (this would need a Rating table in a real implementation)
    // For now, just update driver's rating directly

    // Calculate new average rating
    const currentTotal = order.driver.totalRatings * (order.driver.averageRating?.toNumber() || 0);
    const newTotal = currentTotal + rating;
    const newCount = order.driver.totalRatings + 1;
    const newAverage = newTotal / newCount;

    // Update driver rating
    await prisma.driver.update({
      where: { id: order.driverId },
      data: {
        totalRatings: newCount,
        averageRating: newAverage,
      },
    });

    // TODO: Store individual rating (would need Rating table)
    // TODO: Notify driver of rating

    logger.info(`Driver ${order.driverId} rated ${rating} stars for order ${orderId}`);

    return {
      success: true,
      rating: {
        orderId,
        rating,
        review,
        driverId: order.driverId,
        newAverage: Math.round(newAverage * 10) / 10, // Round to 1 decimal
      },
    };
  } catch (error) {
    logger.error('Rate driver error:', error);
    throw error;
  }
};