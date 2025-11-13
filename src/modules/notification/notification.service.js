import { prisma } from '../../config/database.js';
import { sendToUser, sendToMultipleUsers, sendToTopic } from './channels/push.channel.js';
import { sendEmail, sendTemplateEmail } from './channels/email.channel.js';
import { sendSms, sendOtpSms, sendOrderStatusSms, sendDriverNotificationSms } from './channels/sms.channel.js';
import { notificationQueue } from '../../jobs/queue.js';
import { logger } from '../../shared/utils/logger.js';
import { ValidationError, NotFoundError } from '../../shared/errors/index.js';
import { NOTIFICATION_CHANNELS } from '../../config/constants.js';

// Import templates
import * as driverTemplates from './templates/push/driver-templates.js';
import * as userTemplates from './templates/push/user-templates.js';
import * as emailTemplates from './templates/email/email-templates.js';
import * as smsTemplates from './templates/sms/sms-templates.js';

/**
 * Send notification through multiple channels
 * @param {string} userId - User ID
 * @param {Object} notification - Notification object
 * @param {Array} channels - Array of channels ['PUSH', 'EMAIL', 'SMS']
 * @param {boolean} immediate - Send immediately or queue
 * @returns {Promise<Object>} Send results
 */
export const sendNotification = async (userId, notification, channels = ['PUSH'], immediate = true) => {
  try {
    // Validate user exists
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, fullName: true, email: true, phone: true, role: true },
    });

    if (!user) {
      throw NotFoundError.resourceNotFound('User');
    }

    // Validate channels
    const validChannels = channels.filter(channel => 
      Object.values(NOTIFICATION_CHANNELS).includes(channel)
    );

    if (validChannels.length === 0) {
      throw ValidationError.invalidField('channels', 'No valid channels provided');
    }

    if (immediate) {
      // Send immediately
      const results = {
        success: true,
        userId,
        notification: {
          type: notification.type || 'GENERAL',
          title: notification.title,
          body: notification.body,
        },
        channels: {},
      };

      // Send through each channel
      for (const channel of validChannels) {
        try {
          let channelResult;

          switch (channel) {
            case 'PUSH':
              channelResult = await sendToUser(userId, notification);
              break;
            case 'EMAIL':
              if (user.email) {
                channelResult = await sendEmail(
                  user.email,
                  notification.title,
                  notification.htmlContent || notification.body,
                  notification.textContent || notification.body
                );
              } else {
                channelResult = { success: false, message: 'No email address' };
              }
              break;
            case 'SMS':
              if (user.phone) {
                channelResult = await sendSms(user.phone, notification.body);
              } else {
                channelResult = { success: false, message: 'No phone number' };
              }
              break;
            default:
              channelResult = { success: false, message: 'Unsupported channel' };
          }

          results.channels[channel] = channelResult;
        } catch (error) {
          logger.error(`Failed to send ${channel} notification to user ${userId}:`, error);
          results.channels[channel] = { success: false, error: error.message };
        }
      }

      return results;
    } else {
      // Queue notification
      const jobData = {
        userId,
        notification,
        channels: validChannels,
      };

      await notificationQueue.add('send-notification', jobData, {
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 2000,
        },
        removeOnComplete: 24 * 60 * 60 * 1000, // 24 hours
        removeOnFail: 7 * 24 * 60 * 60 * 1000, // 7 days
      });

      return { success: true, queued: true, userId };
    }
  } catch (error) {
    logger.error('Send notification error:', error);
    throw error;
  }
};

/**
 * Register device token
 * @param {string} userId - User ID
 * @param {string} token - FCM token
 * @param {string} platform - Platform (IOS, ANDROID, WEB)
 * @param {string} deviceId - Device ID (optional)
 * @returns {Promise<Object>} Device token record
 */
export const registerDevice = async (userId, token, platform, deviceId = null) => {
  try {
    // Validate user exists
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true },
    });

    if (!user) {
      throw NotFoundError.resourceNotFound('User');
    }

    // Check if token already exists
    const existingToken = await prisma.deviceToken.findUnique({
      where: { fcmToken: token },
    });

    let deviceToken;

    if (existingToken) {
      // Update existing token
      deviceToken = await prisma.deviceToken.update({
        where: { fcmToken: token },
        data: {
          userId,
          platform,
          deviceId,
          isActive: true,
          lastUsedAt: new Date(),
        },
      });
    } else {
      // Create new token
      deviceToken = await prisma.deviceToken.create({
        data: {
          userId,
          fcmToken: token,
          platform,
          deviceId,
          isActive: true,
        },
      });
    }

    // Deactivate other tokens for the same device (if deviceId provided)
    if (deviceId) {
      await prisma.deviceToken.updateMany({
        where: {
          userId,
          deviceId,
          fcmToken: { not: token },
        },
        data: {
          isActive: false,
        },
      });
    }

    logger.info(`Device token registered for user ${userId}, platform: ${platform}`);

    return {
      success: true,
      deviceToken: {
        id: deviceToken.id,
        platform: deviceToken.platform,
        isActive: deviceToken.isActive,
        lastUsedAt: deviceToken.lastUsedAt,
      },
    };
  } catch (error) {
    logger.error('Register device error:', error);
    throw error;
  }
};

/**
 * Unregister device token
 * @param {string} token - FCM token
 * @returns {Promise<Object>} Success result
 */
export const unregisterDevice = async (token) => {
  try {
    const deviceToken = await prisma.deviceToken.findUnique({
      where: { fcmToken: token },
    });

    if (!deviceToken) {
      throw NotFoundError.resourceNotFound('Device token');
    }

    // Deactivate token
    await prisma.deviceToken.update({
      where: { fcmToken: token },
      data: {
        isActive: false,
      },
    });

    logger.info(`Device token deactivated: ${token}`);

    return {
      success: true,
      message: 'Device token deactivated',
    };
  } catch (error) {
    logger.error('Unregister device error:', error);
    throw error;
  }
};

/**
 * Mark notification as read
 * @param {string} notificationId - Notification ID
 * @param {string} userId - User ID
 * @returns {Promise<Object>} Updated notification
 */
export const markAsRead = async (notificationId, userId) => {
  try {
    const notification = await prisma.notificationLog.findUnique({
      where: { id: notificationId },
    });

    if (!notification) {
      throw NotFoundError.resourceNotFound('Notification');
    }

    if (notification.userId !== userId) {
      throw ValidationError.unauthorized('Not authorized to mark this notification as read');
    }

    const updatedNotification = await prisma.notificationLog.update({
      where: { id: notificationId },
      data: {
        readAt: new Date(),
        status: 'READ',
      },
    });

    return {
      success: true,
      notification: updatedNotification,
    };
  } catch (error) {
    logger.error('Mark notification as read error:', error);
    throw error;
  }
};

/**
 * Get notification history
 * @param {string} userId - User ID
 * @param {Object} pagination - Pagination options
 * @returns {Promise<Object>} Notification history
 */
export const getNotificationHistory = async (userId, pagination = {}) => {
  try {
    const { page = 1, limit = 20, status, type } = pagination;
    const skip = (page - 1) * limit;

    const where = {
      userId,
      channel: { in: ['PUSH', 'IN_APP'] },
    };

    if (status) {
      where.status = status;
    }

    if (type) {
      where.type = type;
    }

    const [notifications, total] = await Promise.all([
      prisma.notificationLog.findMany({
        where,
        orderBy: {
          createdAt: 'desc',
        },
        skip,
        take: limit,
      }),
      prisma.notificationLog.count({ where }),
    ]);

    return {
      success: true,
      notifications,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  } catch (error) {
    logger.error('Get notification history error:', error);
    throw error;
  }
};

/**
 * Mark all notifications as read for user
 * @param {string} userId - User ID
 * @returns {Promise<Object>} Success result
 */
export const markAllAsRead = async (userId) => {
  try {
    const result = await prisma.notificationLog.updateMany({
      where: {
        userId,
        channel: { in: ['PUSH', 'IN_APP'] },
        readAt: null,
      },
      data: {
        readAt: new Date(),
        status: 'READ',
      },
    });

    return {
      success: true,
      count: result.count,
      message: `Marked ${result.count} notifications as read`,
    };
  } catch (error) {
    logger.error('Mark all notifications as read error:', error);
    throw error;
  }
};

// Convenience wrapper functions using templates

/**
 * Notify driver of new order
 * @param {string} driverId - Driver ID
 * @param {Object} orderData - Order data
 * @returns {Promise<Object>} Send result
 */
export const notifyNewOrder = async (driverId, orderData) => {
  try {
    const notification = driverTemplates.newOrderTemplate(orderData);
    return await sendNotification(driverId, notification, ['PUSH'], true);
  } catch (error) {
    logger.error('Notify new order error:', error);
    throw error;
  }
};

/**
 * Notify user of driver assignment
 * @param {string} userId - User ID
 * @param {Object} driverData - Driver data
 * @returns {Promise<Object>} Send result
 */
export const notifyDriverAssigned = async (userId, driverData) => {
  try {
    const notification = userTemplates.driverAssignedTemplate(driverData);
    return await sendNotification(userId, notification, ['PUSH'], true);
  } catch (error) {
    logger.error('Notify driver assigned error:', error);
    throw error;
  }
};

/**
 * Notify of delivery completion
 * @param {string} userId - User ID
 * @param {Object} orderData - Order data
 * @returns {Promise<Object>} Send result
 */
export const notifyDeliveryCompleted = async (userId, orderData) => {
  try {
    const pushNotification = userTemplates.deliveryCompletedTemplate(orderData);
    const emailData = emailTemplates.orderCompletedEmailTemplate({
      fullName: orderData.customerName,
      email: orderData.customerEmail,
      orderId: orderData.orderId,
      fare: orderData.fare,
      driverName: orderData.driverName,
    });

    // Send push immediately, queue email
    const [pushResult] = await Promise.all([
      sendNotification(userId, pushNotification, ['PUSH'], true),
      sendNotification(userId, {
        type: 'ORDER_DELIVERED',
        title: emailData.subject,
        htmlContent: emailData.html,
        textContent: emailData.text,
      }, ['EMAIL'], false),
    ]);

    return pushResult;
  } catch (error) {
    logger.error('Notify delivery completed error:', error);
    throw error;
  }
};

/**
 * Notify of KYC status change
 * @param {string} driverId - Driver ID
 * @param {string} status - KYC status
 * @param {string} reason - Rejection reason (if applicable)
 * @returns {Promise<Object>} Send result
 */
export const notifyKycStatus = async (driverId, status, reason = null) => {
  try {
    // Get driver details
    const driver = await prisma.driver.findUnique({
      where: { userId: driverId },
      include: {
        user: {
          select: { fullName: true, email: true, phone: true },
        },
      },
    });

    if (!driver) {
      throw NotFoundError.resourceNotFound('Driver');
    }

    let pushNotification;
    let emailData;

    if (status === 'APPROVED') {
      pushNotification = driverTemplates.kycApprovedTemplate();
      emailData = emailTemplates.kycApprovedEmailTemplate({
        fullName: driver.user.fullName,
        email: driver.user.email,
      });
    } else {
      pushNotification = driverTemplates.kycRejectedTemplate(reason);
      emailData = emailTemplates.kycRejectedEmailTemplate({
        fullName: driver.user.fullName,
        email: driver.user.email,
        reason,
      });
    }

    // Send through multiple channels
    const channels = ['PUSH'];
    if (driver.user.email) channels.push('EMAIL');
    if (driver.user.phone) channels.push('SMS');

    return await sendNotification(driverId, pushNotification, channels, true);
  } catch (error) {
    logger.error('Notify KYC status error:', error);
    throw error;
  }
};

/**
 * Notify of payment received
 * @param {string} driverId - Driver ID
 * @param {number} amount - Amount
 * @param {string} orderId - Order ID
 * @returns {Promise<Object>} Send result
 */
export const notifyPaymentReceived = async (driverId, amount, orderId) => {
  try {
    const notification = driverTemplates.paymentReceivedTemplate({ amount, orderId });
    return await sendNotification(driverId, notification, ['PUSH'], false);
  } catch (error) {
    logger.error('Notify payment received error:', error);
    throw error;
  }
};

/**
 * Notify of dispute created
 * @param {string} userId - User ID
 * @param {Object} disputeData - Dispute data
 * @returns {Promise<Object>} Send result
 */
export const notifyDisputeCreated = async (userId, disputeData) => {
  try {
    // Get user role to determine template
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { role: true },
    });

    if (!user) {
      throw NotFoundError.resourceNotFound('User');
    }

    let notification;
    if (user.role === 'DRIVER') {
      notification = driverTemplates.disputeCreatedTemplate(disputeData);
    } else {
      notification = userTemplates.orderCancelledTemplate({
        orderId: disputeData.orderId,
        reason: 'Dispute raised',
      });
    }

    return await sendNotification(userId, notification, ['PUSH', 'EMAIL'], true);
  } catch (error) {
    logger.error('Notify dispute created error:', error);
    throw error;
  }
};

/**
 * Send OTP notification
 * @param {string} userId - User ID
 * @param {string} otp - OTP code
 * @param {string} purpose - Purpose of OTP
 * @returns {Promise<Object>} Send result
 */
export const sendOtpNotification = async (userId, otp, purpose) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { fullName: true, email: true, phone: true },
    });

    if (!user) {
      throw NotFoundError.resourceNotFound('User');
    }

    const channels = [];
    
    // Always send SMS if phone is available
    if (user.phone) {
      channels.push('SMS');
      await sendOtpSms(user.phone, otp, purpose);
    }
    
    // Send email if available
    if (user.email) {
      channels.push('EMAIL');
      const emailData = emailTemplates.passwordResetEmailTemplate({
        fullName: user.fullName,
        email: user.email,
        otp,
      });
      
      await sendEmail(user.email, emailData.subject, emailData.html, emailData.text);
    }

    return {
      success: true,
      channels,
      message: `OTP sent via ${channels.join(' and ')}`,
    };
  } catch (error) {
    logger.error('Send OTP notification error:', error);
    throw error;
  }
};