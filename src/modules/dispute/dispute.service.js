import { prisma } from '../../config/database.js';
import { logger } from '../../shared/utils/logger.js';
import { ValidationError, NotFoundError } from '../../shared/errors/index.js';
import { ORDER_STATUS, DISPUTE_STATUS } from '../../config/constants.js';
import { notifyDisputeCreated, notifyDisputeResolved } from '../notification/notification.service.js';

/**
 * Create a new dispute
 * @param {string} userId - User ID (customer or driver)
 * @param {Object} disputeData - Dispute data
 * @returns {Promise<Object>} Created dispute
 */
export const createDispute = async (userId, disputeData) => {
  try {
    const { deliveryId, issueTitle, description } = disputeData;

    // Verify delivery exists and user is involved
    const delivery = await prisma.delivery.findUnique({
      where: { id: deliveryId },
      include: {
        customer: {
          select: { id: true, fullName: true, email: true },
        },
        driver: {
          include: {
            user: {
              select: { id: true, fullName: true, email: true },
            },
          },
        },
      },
    });

    if (!delivery) {
      throw NotFoundError.resourceNotFound('Delivery');
    }

    // Verify user is involved in this delivery
    const isCustomer = delivery.customerUserId === userId;
    const isDriver = delivery.driver?.userId === userId;

    if (!isCustomer && !isDriver) {
      throw ValidationError.unauthorized('You are not authorized to create a dispute for this delivery');
    }

    // Check if dispute already exists for this delivery
    const existingDispute = await prisma.dispute.findFirst({
      where: {
        deliveryId,
        status: { in: ['OPEN', 'IN_PROGRESS'] },
      },
    });

    if (existingDispute) {
      throw ValidationError.invalidField('deliveryId', 'A dispute is already open for this delivery');
    }

    // Create dispute record
    const dispute = await prisma.dispute.create({
      data: {
        deliveryId,
        raisedByUserId: userId,
        title: issueTitle,
        description,
        status: DISPUTE_STATUS.OPEN,
      },
      include: {
        delivery: {
          include: {
            customer: {
              select: { id: true, fullName: true, email: true },
            },
            driver: {
              include: {
                user: {
                  select: { id: true, fullName: true, email: true },
                },
              },
            },
          },
        },
        raisedBy: {
          select: { id: true, fullName: true, email: true },
        },
      },
    });

    // Update delivery status to DISPUTED
    await prisma.delivery.update({
      where: { id: deliveryId },
      data: { status: ORDER_STATUS.DISPUTED },
    });

    // Notify admin about new dispute
    // TODO: Send notification to all admin users
    logger.info(`New dispute created for delivery ${deliveryId} by user ${userId}`);

    // Notify the other party about the dispute
    const otherPartyId = isCustomer ? delivery.driver?.userId : delivery.customerUserId;
    if (otherPartyId) {
      await notifyDisputeCreated(otherPartyId, {
        disputeId: dispute.id,
        orderId: deliveryId,
        title: issueTitle,
      });
    }

    return {
      success: true,
      dispute,
    };
  } catch (error) {
    logger.error('Create dispute error:', error);
    throw error;
  }
};

/**
 * Get user's disputes
 * @param {string} userId - User ID
 * @param {Object} pagination - Pagination options
 * @returns {Promise<Object>} User disputes
 */
export const getUserDisputes = async (userId, pagination = {}) => {
  try {
    const { page = 1, limit = 20 } = pagination;
    const skip = (page - 1) * limit;

    const [disputes, total] = await Promise.all([
      prisma.dispute.findMany({
        where: { raisedByUserId: userId },
        include: {
          delivery: {
            include: {
              customer: {
                select: { id: true, fullName: true },
              },
              driver: {
                include: {
                  user: {
                    select: { id: true, fullName: true },
                  },
                },
              },
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
        skip,
        take: limit,
      }),
      prisma.dispute.count({
        where: { raisedByUserId: userId },
      }),
    ]);

    return {
      success: true,
      disputes,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  } catch (error) {
    logger.error('Get user disputes error:', error);
    throw error;
  }
};

/**
 * Get dispute details
 * @param {string} disputeId - Dispute ID
 * @param {string} userId - User ID requesting details
 * @returns {Promise<Object>} Dispute details
 */
export const getDisputeDetails = async (disputeId, userId) => {
  try {
    const dispute = await prisma.dispute.findUnique({
      where: { id: disputeId },
      include: {
        delivery: {
          include: {
            customer: {
              select: { id: true, fullName: true, email: true, phone: true },
            },
            driver: {
              include: {
                user: {
                  select: { id: true, fullName: true, email: true, phone: true },
                },
              },
            },
          },
        },
        raisedBy: {
          select: { id: true, fullName: true, email: true },
        },
        resolvedByAdmin: {
          select: { id: true, fullName: true, email: true },
        },
      },
    });

    if (!dispute) {
      throw NotFoundError.resourceNotFound('Dispute');
    }

    // Verify user is involved in this dispute
    const isInvolved = 
      dispute.raisedByUserId === userId ||
      dispute.delivery.customerUserId === userId ||
      dispute.delivery.driver?.userId === userId;

    if (!isInvolved) {
      throw ValidationError.unauthorized('You are not authorized to view this dispute');
    }

    return {
      success: true,
      dispute,
    };
  } catch (error) {
    logger.error('Get dispute details error:', error);
    throw error;
  }
};

/**
 * Get all disputes (Admin only)
 * @param {Object} filters - Filter options
 * @param {Object} pagination - Pagination options
 * @returns {Promise<Object>} All disputes
 */
export const getAllDisputes = async (filters = {}, pagination = {}) => {
  try {
    const { page = 1, limit = 20 } = pagination;
    const { status, search, startDate, endDate } = filters;
    const skip = (page - 1) * limit;

    const where = {};

    // Apply filters
    if (status) {
      where.status = status;
    }

    if (search) {
      where.OR = [
        {
          title: {
            contains: search,
            mode: 'insensitive',
          },
        },
        {
          delivery: {
            id: {
              contains: search,
              mode: 'insensitive',
            },
          },
        },
      ];
    }

    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) {
        where.createdAt.gte = new Date(startDate);
      }
      if (endDate) {
        where.createdAt.lte = new Date(endDate);
      }
    }

    const [disputes, total] = await Promise.all([
      prisma.dispute.findMany({
        where,
        include: {
          delivery: {
            include: {
              customer: {
                select: { id: true, fullName: true, email: true },
              },
              driver: {
                include: {
                  user: {
                    select: { id: true, fullName: true, email: true },
                  },
                },
              },
            },
          },
          raisedBy: {
            select: { id: true, fullName: true, email: true },
          },
          resolvedByAdmin: {
            select: { id: true, fullName: true, email: true },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
        skip,
        take: limit,
      }),
      prisma.dispute.count({ where }),
    ]);

    return {
      success: true,
      disputes,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  } catch (error) {
    logger.error('Get all disputes error:', error);
    throw error;
  }
};

/**
 * Update dispute status (Admin only)
 * @param {string} disputeId - Dispute ID
 * @param {string} adminId - Admin user ID
 * @param {Object} updateData - Update data
 * @returns {Promise<Object>} Updated dispute
 */
export const updateDisputeStatus = async (disputeId, adminId, updateData) => {
  try {
    const { status, resolutionNotes } = updateData;

    // Verify dispute exists
    const dispute = await prisma.dispute.findUnique({
      where: { id: disputeId },
      include: {
        delivery: {
          include: {
            customer: {
              select: { id: true, fullName: true, email: true },
            },
            driver: {
              include: {
                user: {
                  select: { id: true, fullName: true, email: true },
                },
              },
            },
          },
        },
      },
    });

    if (!dispute) {
      throw NotFoundError.resourceNotFound('Dispute');
    }

    // Validate status transition
    const validTransitions = {
      [DISPUTE_STATUS.OPEN]: [DISPUTE_STATUS.IN_PROGRESS, DISPUTE_STATUS.RESOLVED, DISPUTE_STATUS.CLOSED],
      [DISPUTE_STATUS.IN_PROGRESS]: [DISPUTE_STATUS.RESOLVED, DISPUTE_STATUS.CLOSED],
      [DISPUTE_STATUS.RESOLVED]: [DISPUTE_STATUS.CLOSED],
      [DISPUTE_STATUS.CLOSED]: [], // Cannot change from closed
    };

    if (!validTransitions[dispute.status]?.includes(status)) {
      throw ValidationError.invalidField('status', `Cannot transition from ${dispute.status} to ${status}`);
    }

    // Update dispute
    const updatedDispute = await prisma.dispute.update({
      where: { id: disputeId },
      data: {
        status,
        ...(resolutionNotes && { resolutionNotes }),
        ...(status === DISPUTE_STATUS.RESOLVED && {
          resolvedByAdminId: adminId,
          resolvedAt: new Date(),
        }),
      },
      include: {
        delivery: {
          include: {
            customer: {
              select: { id: true, fullName: true, email: true },
            },
            driver: {
              include: {
                user: {
                  select: { id: true, fullName: true, email: true },
                },
              },
            },
          },
        },
        raisedBy: {
          select: { id: true, fullName: true, email: true },
        },
        resolvedByAdmin: {
          select: { id: true, fullName: true, email: true },
        },
      },
    });

    // Notify parties about status change
    if (status === DISPUTE_STATUS.RESOLVED || status === DISPUTE_STATUS.CLOSED) {
      await notifyDisputeResolved(dispute.delivery.customerUserId, {
        disputeId,
        orderId: dispute.deliveryId,
        resolution: resolutionNotes || 'Dispute resolved',
      });

      if (dispute.delivery.driver?.userId) {
        await notifyDisputeResolved(dispute.delivery.driver.userId, {
          disputeId,
          orderId: dispute.deliveryId,
          resolution: resolutionNotes || 'Dispute resolved',
        });
      }
    }

    logger.info(`Dispute ${disputeId} status updated to ${status} by admin ${adminId}`);

    return {
      success: true,
      dispute: updatedDispute,
    };
  } catch (error) {
    logger.error('Update dispute status error:', error);
    throw error;
  }
};

/**
 * Resolve dispute with final action (Admin only)
 * @param {string} disputeId - Dispute ID
 * @param {string} adminId - Admin user ID
 * @param {Object} resolutionData - Resolution data
 * @returns {Promise<Object>} Resolved dispute
 */
export const resolveDispute = async (disputeId, adminId, resolutionData) => {
  try {
    const { resolutionNotes, finalAction } = resolutionData;

    // Verify dispute exists
    const dispute = await prisma.dispute.findUnique({
      where: { id: disputeId },
      include: {
        delivery: {
          include: {
            customer: {
              select: { id: true, fullName: true, email: true },
            },
            driver: {
              include: {
                user: {
                  select: { id: true, fullName: true, email: true },
                },
              },
            },
          },
        },
      },
    });

    if (!dispute) {
      throw NotFoundError.resourceNotFound('Dispute');
    }

    // Update dispute to resolved
    const updatedDispute = await prisma.dispute.update({
      where: { id: disputeId },
      data: {
        status: DISPUTE_STATUS.RESOLVED,
        resolutionNotes,
        resolvedByAdminId: adminId,
        resolvedAt: new Date(),
      },
      include: {
        delivery: {
          include: {
            customer: {
              select: { id: true, fullName: true, email: true },
            },
            driver: {
              include: {
                user: {
                  select: { id: true, fullName: true, email: true },
                },
              },
            },
          },
        },
        raisedBy: {
          select: { id: true, fullName: true, email: true },
        },
        resolvedByAdmin: {
          select: { id: true, fullName: true, email: true },
        },
      },
    });

    // Execute final action based on resolution
    await executeFinalAction(dispute.delivery, finalAction, resolutionNotes);

    // Update delivery status from DISPUTED to appropriate status
    let newDeliveryStatus = ORDER_STATUS.COMPLETED;
    if (finalAction === 'REFUND_ISSUED') {
      newDeliveryStatus = ORDER_STATUS.COMPLETED; // Keep as completed but mark payment
    } else if (finalAction === 'DRIVER_PENALIZED') {
      newDeliveryStatus = ORDER_STATUS.COMPLETED;
    }

    await prisma.delivery.update({
      where: { id: dispute.deliveryId },
      data: { status: newDeliveryStatus },
    });

    // Notify both parties about resolution
    await notifyDisputeResolved(dispute.delivery.customerUserId, {
      disputeId,
      orderId: dispute.deliveryId,
      resolution: resolutionNotes,
      finalAction,
    });

    if (dispute.delivery.driver?.userId) {
      await notifyDisputeResolved(dispute.delivery.driver.userId, {
        disputeId,
        orderId: dispute.deliveryId,
        resolution: resolutionNotes,
        finalAction,
      });
    }

    logger.info(`Dispute ${disputeId} resolved with action: ${finalAction} by admin ${adminId}`);

    return {
      success: true,
      dispute: updatedDispute,
      finalAction,
    };
  } catch (error) {
    logger.error('Resolve dispute error:', error);
    throw error;
  }
};

/**
 * Execute final action based on dispute resolution
 * @param {Object} delivery - Delivery object
 * @param {string} finalAction - Final action to execute
 * @param {string} resolutionNotes - Resolution notes
 */
const executeFinalAction = async (delivery, finalAction, resolutionNotes) => {
  try {
    switch (finalAction) {
      case 'REFUND_ISSUED':
        // Update payment status to REFUNDED
        await prisma.delivery.update({
          where: { id: delivery.id },
          data: { paymentStatus: 'REFUNDED' },
        });
        logger.info(`Refund processed for delivery ${delivery.id}`);
        break;

      case 'DRIVER_PENALIZED':
        // Add penalty to driver record (would need penalty field in driver model)
        await prisma.driver.update({
          where: { id: delivery.driverId },
          data: {
            // TODO: Add penalty field to driver model
            // penaltyCount: { increment: 1 },
          },
        });
        logger.info(`Driver ${delivery.driverId} penalized for delivery ${delivery.id}`);
        break;

      case 'CUSTOMER_COMPENSATED':
        // Process compensation (could be credits, coupons, etc.)
        logger.info(`Customer compensated for delivery ${delivery.id}`);
        break;

      case 'NO_ACTION':
        // No additional action needed
        logger.info(`No action taken for dispute on delivery ${delivery.id}`);
        break;

      default:
        logger.warn(`Unknown final action: ${finalAction}`);
    }
  } catch (error) {
    logger.error('Execute final action error:', error);
    // Don't throw error here, just log it
  }
};