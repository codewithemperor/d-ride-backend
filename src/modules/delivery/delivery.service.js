import { prisma } from '../../config/database.js';
import { calculateFare } from './helpers/fare-calculator.js';
import { findNearbyDrivers } from './helpers/driver-matcher.js';
import { canTransition } from './helpers/status-machine.js';
import { successResponse, errorResponse } from '../../shared/utils/response.js';
import { logger } from '../../shared/utils/logger.js';
import { ValidationError, NotFoundError } from '../../shared/errors/index.js';
import { ORDER_STATUS, PAYMENT_STATUS } from '../../config/constants.js';

/**
 * Estimate delivery fare
 * @param {Object} pickupCoords - Pickup coordinates {lat, lng}
 * @param {Object} dropoffCoords - Dropoff coordinates {lat, lng}
 * @param {Object} packageDetails - Package details (optional)
 * @returns {Promise<Object>} Fare estimation
 */
export const estimateFare = async (pickupCoords, dropoffCoords, packageDetails = {}) => {
  try {
    const fareCalculation = calculateFare(pickupCoords, dropoffCoords, packageDetails);
    
    return {
      success: true,
      ...fareCalculation,
    };
  } catch (error) {
    logger.error('Fare estimation error:', error);
    throw error;
  }
};

/**
 * Create a new delivery order
 * @param {string} userId - Customer user ID
 * @param {Object} orderData - Order data
 * @returns {Promise<Object>} Created delivery
 */
export const createDelivery = async (userId, orderData) => {
  try {
    const {
      pickupAddress,
      pickupCoords,
      dropoffAddress,
      dropoffCoords,
      receiverPhone,
      packageImageUrl,
      packageDescription,
      estimatedFare,
      paymentMethod,
    } = orderData;

    // Verify user exists and is a customer
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || user.role !== 'USER') {
      throw ValidationError.invalidField('userId', 'Invalid customer account');
    }

    // Create delivery record
    const delivery = await prisma.delivery.create({
      data: {
        customerUserId: userId,
        receiverPhone,
        pickupAddress,
        pickupCoordinates: pickupCoords,
        dropoffAddress,
        dropoffCoordinates: dropoffCoords,
        packageImageUrl,
        packageDescription,
        estimatedFare,
        paymentMethod,
        status: ORDER_STATUS.PENDING,
      },
      include: {
        customer: {
          select: {
            id: true,
            fullName: true,
            phone: true,
          },
        },
      },
    });

    // Find nearby drivers
    const nearbyDrivers = await findNearbyDrivers(pickupCoords, 10);

    if (nearbyDrivers.length > 0) {
      // Update status to SEARCHING
      await prisma.delivery.update({
        where: { id: delivery.id },
        data: { status: ORDER_STATUS.SEARCHING },
      });

      // TODO: Send push notifications to nearby drivers
      logger.info(`Delivery ${delivery.id} searching for drivers. Found ${nearbyDrivers.length} nearby drivers`);
    } else {
      logger.warn(`No nearby drivers found for delivery ${delivery.id}`);
    }

    // TODO: Schedule auto-dispute job (24 hours delay)

    logger.info(`New delivery created: ${delivery.id} by user ${userId}`);

    return {
      success: true,
      delivery,
    };
  } catch (error) {
    logger.error('Create delivery error:', error);
    throw error;
  }
};

/**
 * Accept a delivery order
 * @param {string} driverId - Driver ID
 * @param {string} deliveryId - Delivery ID
 * @returns {Promise<Object>} Updated delivery
 */
export const acceptDelivery = async (driverId, deliveryId) => {
  try {
    // Get delivery and verify status
    const delivery = await prisma.delivery.findUnique({
      where: { id: deliveryId },
      include: {
        customer: true,
      },
    });

    if (!delivery) {
      throw NotFoundError.resourceNotFound('Delivery');
    }

    if (!([ORDER_STATUS.PENDING, ORDER_STATUS.SEARCHING].includes(delivery.status))) {
      throw ValidationError.invalidField('status', 'Delivery is not available for acceptance');
    }

    // Get driver and verify KYC status
    const driver = await prisma.driver.findUnique({
      where: { userId: driverId },
      include: {
        user: true,
      },
    });

    if (!driver) {
      throw NotFoundError.resourceNotFound('Driver');
    }

    if (driver.overallKycStatus !== 'APPROVED') {
      throw ValidationError.invalidField('kyc', 'Driver KYC not approved');
    }

    // Update delivery with driver assignment
    const updatedDelivery = await prisma.delivery.update({
      where: { id: deliveryId },
      data: {
        driverId: driver.id,
        status: ORDER_STATUS.ACCEPTED,
        acceptedAt: new Date(),
      },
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
      },
    });

    // Update driver status to BUSY
    await prisma.driver.update({
      where: { id: driver.id },
      data: { status: 'BUSY' },
    });

    // Create order status history record
    await prisma.orderStatusHistory.create({
      data: {
        deliveryId,
        fromStatus: delivery.status,
        toStatus: ORDER_STATUS.ACCEPTED,
        changedBy: driverId,
        notes: 'Delivery accepted by driver',
      },
    });

    // TODO: Send notification to customer
    logger.info(`Delivery ${deliveryId} accepted by driver ${driverId}`);

    return {
      success: true,
      delivery: updatedDelivery,
    };
  } catch (error) {
    logger.error('Accept delivery error:', error);
    throw error;
  }
};

/**
 * Reject a delivery order
 * @param {string} driverId - Driver ID
 * @param {string} deliveryId - Delivery ID
 * @returns {Promise<Object>} Success message
 */
export const rejectDelivery = async (driverId, deliveryId) => {
  try {
    // Get delivery and verify status
    const delivery = await prisma.delivery.findUnique({
      where: { id: deliveryId },
    });

    if (!delivery) {
      throw NotFoundError.resourceNotFound('Delivery');
    }

    if (delivery.status !== ORDER_STATUS.SEARCHING) {
      throw ValidationError.invalidField('status', 'Delivery is not available for rejection');
    }

    // TODO: Log rejection for analytics
    logger.info(`Delivery ${deliveryId} rejected by driver ${driverId}`);

    return {
      success: true,
      message: 'Delivery rejected',
    };
  } catch (error) {
    logger.error('Reject delivery error:', error);
    throw error;
  }
};

/**
 * Update delivery status
 * @param {string} deliveryId - Delivery ID
 * @param {string} newStatus - New status
 * @param {string} changedBy - User ID making the change
 * @param {string} notes - Optional notes
 * @returns {Promise<Object>} Updated delivery
 */
export const updateDeliveryStatus = async (deliveryId, newStatus, changedBy, notes = null) => {
  try {
    // Get current delivery
    const delivery = await prisma.delivery.findUnique({
      where: { id: deliveryId },
    });

    if (!delivery) {
      throw NotFoundError.resourceNotFound('Delivery');
    }

    // Validate status transition
    if (!canTransition(delivery.status, newStatus)) {
      throw ValidationError.invalidField('status', `Cannot transition from ${delivery.status} to ${newStatus}`);
    }

    // Update delivery status
    const updatedDelivery = await prisma.delivery.update({
      where: { id: deliveryId },
      data: {
        status: newStatus,
        // Update timestamps based on status
        ...(newStatus === ORDER_STATUS.PACKAGE_PICKED_UP && { pickedUpAt: new Date() }),
        ...(newStatus === ORDER_STATUS.DELIVERED && { deliveredAt: new Date() }),
        ...(newStatus === ORDER_STATUS.COMPLETED && { completedAt: new Date() }),
      },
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
      },
    });

    // Create order status history record
    await prisma.orderStatusHistory.create({
      data: {
        deliveryId,
        fromStatus: delivery.status,
        toStatus: newStatus,
        changedBy,
        notes,
      },
    });

    // TODO: Send notifications based on status change
    // TODO: Broadcast status change via Socket.IO

    logger.info(`Delivery ${deliveryId} status updated from ${delivery.status} to ${newStatus}`);

    return {
      success: true,
      delivery: updatedDelivery,
    };
  } catch (error) {
    logger.error('Update delivery status error:', error);
    throw error;
  }
};

/**
 * Complete a delivery
 * @param {string} deliveryId - Delivery ID
 * @param {string} driverId - Driver ID
 * @returns {Promise<Object>} Updated delivery
 */
export const completeDelivery = async (deliveryId, driverId) => {
  try {
    // Get delivery and verify ownership
    const delivery = await prisma.delivery.findUnique({
      where: { id: deliveryId },
      include: {
        driver: true,
      },
    });

    if (!delivery) {
      throw NotFoundError.resourceNotFound('Delivery');
    }

    if (!delivery.driver || delivery.driver.userId !== driverId) {
      throw ValidationError.invalidField('driverId', 'Driver not assigned to this delivery');
    }

    if (delivery.status !== ORDER_STATUS.DELIVERED) {
      throw ValidationError.invalidField('status', 'Delivery must be delivered before completion');
    }

    // Update delivery to completed
    const updatedDelivery = await prisma.delivery.update({
      where: { id: deliveryId },
      data: {
        status: ORDER_STATUS.COMPLETED,
        completedAt: new Date(),
        paymentStatus: PAYMENT_STATUS.PAID,
      },
      include: {
        customer: {
          select: {
            id: true,
            fullName: true,
            phone: true,
          },
        },
      },
    });

    // Update driver metrics
    await prisma.driver.update({
      where: { id: delivery.driverId },
      data: {
        todayEarnings: { increment: delivery.estimatedFare },
        totalEarnings: { increment: delivery.estimatedFare },
        completedDeliveries: { increment: 1 },
        status: 'ONLINE',
      },
    });

    // Create order status history record
    await prisma.orderStatusHistory.create({
      data: {
        deliveryId,
        fromStatus: ORDER_STATUS.DELIVERED,
        toStatus: ORDER_STATUS.COMPLETED,
        changedBy: driverId,
        notes: 'Delivery completed',
      },
    });

    // TODO: Send notification to customer
    logger.info(`Delivery ${deliveryId} completed by driver ${driverId}`);

    return {
      success: true,
      delivery: updatedDelivery,
    };
  } catch (error) {
    logger.error('Complete delivery error:', error);
    throw error;
  }
};

/**
 * Get active delivery for driver
 * @param {string} driverId - Driver ID
 * @returns {Promise<Object>} Active delivery or null
 */
export const getActiveDelivery = async (driverId) => {
  try {
    const delivery = await prisma.delivery.findFirst({
      where: {
        driver: {
          userId: driverId,
        },
        status: {
          in: [
            ORDER_STATUS.ACCEPTED,
            ORDER_STATUS.DRIVER_EN_ROUTE_TO_PICKUP,
            ORDER_STATUS.ARRIVED_AT_PICKUP,
            ORDER_STATUS.PACKAGE_PICKED_UP,
            ORDER_STATUS.IN_TRANSIT,
            ORDER_STATUS.ARRIVED_AT_DROPOFF,
            ORDER_STATUS.DELIVERED,
          ],
        },
      },
      include: {
        customer: {
          select: {
            id: true,
            fullName: true,
            phone: true,
          },
        },
      },
      orderBy: {
        requestedAt: 'desc',
      },
    });

    return {
      success: true,
      delivery,
    };
  } catch (error) {
    logger.error('Get active delivery error:', error);
    throw error;
  }
};

/**
 * Track delivery
 * @param {string} deliveryId - Delivery ID
 * @returns {Promise<Object>} Tracking data
 */
export const trackDelivery = async (deliveryId) => {
  try {
    const delivery = await prisma.delivery.findUnique({
      where: { id: deliveryId },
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
      },
    });

    if (!delivery) {
      throw NotFoundError.resourceNotFound('Delivery');
    }

    // TODO: Get driver's current location from Redis
    // TODO: Calculate ETA using geospatial utility

    return {
      success: true,
      delivery,
      // TODO: Add tracking data
    };
  } catch (error) {
    logger.error('Track delivery error:', error);
    throw error;
  }
};

/**
 * Get user's orders
 * @param {string} userId - User ID
 * @param {Object} pagination - Pagination options
 * @returns {Promise<Object>} User orders
 */
export const getUserOrders = async (userId, pagination = {}) => {
  try {
    const { page = 1, limit = 20 } = pagination;
    const skip = (page - 1) * limit;

    const [orders, total] = await Promise.all([
      prisma.delivery.findMany({
        where: { customerUserId: userId },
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
      prisma.delivery.count({
        where: { customerUserId: userId },
      }),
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
    logger.error('Get user orders error:', error);
    throw error;
  }
};

/**
 * Confirm payment for delivery
 * @param {string} deliveryId - Delivery ID
 * @param {string} userId - User ID
 * @returns {Promise<Object>} Updated delivery
 */
export const confirmPayment = async (deliveryId, userId) => {
  try {
    // Get delivery and verify ownership
    const delivery = await prisma.delivery.findUnique({
      where: { id: deliveryId },
    });

    if (!delivery) {
      throw NotFoundError.resourceNotFound('Delivery');
    }

    if (delivery.customerUserId !== userId) {
      throw ValidationError.invalidField('userId', 'Not authorized to confirm payment for this delivery');
    }

    if (delivery.paymentStatus === PAYMENT_STATUS.PAID) {
      throw ValidationError.invalidField('paymentStatus', 'Payment already confirmed');
    }

    // Update payment status
    const updatedDelivery = await prisma.delivery.update({
      where: { id: deliveryId },
      data: {
        paymentStatus: PAYMENT_STATUS.PAID,
        // If delivery is delivered and paid, mark as completed
        ...(delivery.status === ORDER_STATUS.DELIVERED && {
          status: ORDER_STATUS.COMPLETED,
          completedAt: new Date(),
        }),
      },
    });

    logger.info(`Payment confirmed for delivery ${deliveryId} by user ${userId}`);

    return {
      success: true,
      delivery: updatedDelivery,
    };
  } catch (error) {
    logger.error('Confirm payment error:', error);
    throw error;
  }
};