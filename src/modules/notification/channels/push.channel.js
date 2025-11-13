import { prisma } from '../../../config/database.js';
import { logger } from '../../../shared/utils/logger.js';
import { ValidationError } from '../../../shared/errors/index.js';

// Firebase Admin SDK will be initialized in config/firebase.js
let admin;

/**
 * Initialize Firebase Admin SDK
 */
const initializeFirebase = () => {
  try {
    // Import Firebase Admin SDK dynamically
    import('../../../config/firebase.js').then(({ default: firebaseAdmin }) => {
      admin = firebaseAdmin;
      logger.info('Firebase Admin SDK initialized for push notifications');
    }).catch(error => {
      logger.error('Failed to initialize Firebase Admin SDK:', error);
    });
  } catch (error) {
    logger.error('Firebase initialization error:', error);
  }
};

// Initialize on module load
initializeFirebase();

/**
 * Send push notification to a single user
 * @param {string} userId - User ID
 * @param {Object} notification - Notification object
 * @returns {Promise<Object>} Send result
 */
export const sendToUser = async (userId, notification) => {
  try {
    if (!admin) {
      throw new Error('Firebase Admin SDK not initialized');
    }

    // Fetch all active device tokens for the user
    const deviceTokens = await prisma.deviceToken.findMany({
      where: {
        userId,
        isActive: true,
      },
      select: {
        fcmToken: true,
        platform: true,
        deviceId: true,
      },
    });

    if (deviceTokens.length === 0) {
      logger.warn(`No active device tokens found for user ${userId}`);
      return { success: true, successCount: 0, failureCount: 0, message: 'No active devices' };
    }

    const tokens = deviceTokens.map(dt => dt.fcmToken);
    
    // Prepare FCM message
    const fcmMessage = {
      tokens,
      notification: {
        title: notification.title,
        body: notification.body,
        imageUrl: notification.imageUrl || null,
      },
      data: {
        ...notification.data,
        notificationType: notification.type || 'GENERAL',
        timestamp: Date.now().toString(),
      },
      android: {
        priority: 'high',
        notification: {
          channelId: 'd_ride_notifications',
          sound: 'default',
          clickAction: notification.clickAction || 'FLUTTER_NOTIFICATION_CLICK',
        },
      },
      apns: {
        payload: {
          aps: {
            sound: 'default',
            badge: await getBadgeCount(userId),
            contentAvailable: true,
          },
        },
      },
    };

    // Send multicast message
    const response = await admin.messaging().sendEachForMulticast(fcmMessage);
    
    // Handle failed tokens
    const failedTokens = [];
    response.responses.forEach((resp, idx) => {
      if (!resp.success) {
        const token = tokens[idx];
        const error = resp.error;
        
        if (
          error.code === 'messaging/invalid-registration-token' ||
          error.code === 'messaging/registration-token-not-registered'
        ) {
          failedTokens.push(token);
        }
      }
    });

    // Deactivate failed tokens
    if (failedTokens.length > 0) {
      await prisma.deviceToken.updateMany({
        where: {
          fcmToken: { in: failedTokens },
        },
        data: {
          isActive: false,
        },
      });
    }

    // Create notification log
    await prisma.notificationLog.create({
      data: {
        userId,
        type: notification.type || 'GENERAL',
        channel: 'PUSH',
        title: notification.title,
        body: notification.body,
        additionalData: notification.data || {},
        status: response.failureCount === 0 ? 'SENT' : 'PARTIAL',
        sentAt: new Date(),
        errorMessage: response.failureCount > 0 ? `${response.failureCount} tokens failed` : null,
      },
    });

    logger.info(`Push notification sent to user ${userId}: ${response.successCount} success, ${response.failureCount} failed`);

    return {
      success: true,
      successCount: response.successCount,
      failureCount: response.failureCount,
      failedTokens,
    };
  } catch (error) {
    logger.error('Send push notification error:', error);
    
    // Log failed notification
    try {
      await prisma.notificationLog.create({
        data: {
          userId,
          type: notification.type || 'GENERAL',
          channel: 'PUSH',
          title: notification.title,
          body: notification.body,
          additionalData: notification.data || {},
          status: 'FAILED',
          errorMessage: error.message,
        },
      });
    } catch (logError) {
      logger.error('Failed to log notification error:', logError);
    }

    throw error;
  }
};

/**
 * Send push notification to multiple users
 * @param {Array} userIds - Array of user IDs
 * @param {Object} notification - Notification object
 * @returns {Promise<Object>} Send results
 */
export const sendToMultipleUsers = async (userIds, notification) => {
  try {
    const results = {
      total: userIds.length,
      successful: 0,
      failed: 0,
      details: [],
    };

    for (const userId of userIds) {
      try {
        const result = await sendToUser(userId, notification);
        if (result.success) {
          results.successful++;
        } else {
          results.failed++;
        }
        results.details.push({ userId, result });
      } catch (error) {
        results.failed++;
        results.details.push({ userId, error: error.message });
      }
    }

    return results;
  } catch (error) {
    logger.error('Send push notification to multiple users error:', error);
    throw error;
  }
};

/**
 * Send push notification to a topic
 * @param {string} topic - Topic name
 * @param {Object} notification - Notification object
 * @returns {Promise<Object>} Send result
 */
export const sendToTopic = async (topic, notification) => {
  try {
    if (!admin) {
      throw new Error('Firebase Admin SDK not initialized');
    }

    const fcmMessage = {
      topic,
      notification: {
        title: notification.title,
        body: notification.body,
        imageUrl: notification.imageUrl || null,
      },
      data: {
        ...notification.data,
        notificationType: notification.type || 'GENERAL',
        timestamp: Date.now().toString(),
      },
      android: {
        priority: 'high',
        notification: {
          channelId: 'd_ride_notifications',
          sound: 'default',
          clickAction: notification.clickAction || 'FLUTTER_NOTIFICATION_CLICK',
        },
      },
      apns: {
        payload: {
          aps: {
            sound: 'default',
            contentAvailable: true,
          },
        },
      },
    };

    const response = await admin.messaging().send(fcmMessage);
    
    logger.info(`Push notification sent to topic ${topic}: ${response}`);

    return {
      success: true,
      messageId: response,
    };
  } catch (error) {
    logger.error('Send push notification to topic error:', error);
    throw error;
  }
};

/**
 * Get badge count for user (unread notifications)
 * @param {string} userId - User ID
 * @returns {Promise<number>} Badge count
 */
export const getBadgeCount = async (userId) => {
  try {
    const count = await prisma.notificationLog.count({
      where: {
        userId,
        channel: 'PUSH',
        status: 'SENT',
        readAt: null,
      },
    });

    return count;
  } catch (error) {
    logger.error('Get badge count error:', error);
    return 0;
  }
};

/**
 * Subscribe user to topic
 * @param {string} userId - User ID
 * @param {string} topic - Topic name
 * @returns {Promise<Object>} Subscription result
 */
export const subscribeToTopic = async (userId, topic) => {
  try {
    if (!admin) {
      throw new Error('Firebase Admin SDK not initialized');
    }

    const deviceTokens = await prisma.deviceToken.findMany({
      where: {
        userId,
        isActive: true,
      },
      select: {
        fcmToken: true,
      },
    });

    if (deviceTokens.length === 0) {
      return { success: true, message: 'No active devices to subscribe' };
    }

    const tokens = deviceTokens.map(dt => dt.fcmToken);
    const response = await admin.messaging().subscribeToTopic(tokens, topic);

    logger.info(`User ${userId} subscribed to topic ${topic}: ${response.successCount} success, ${response.failureCount} failed`);

    return {
      success: true,
      successCount: response.successCount,
      failureCount: response.failureCount,
    };
  } catch (error) {
    logger.error('Subscribe to topic error:', error);
    throw error;
  }
};

/**
 * Unsubscribe user from topic
 * @param {string} userId - User ID
 * @param {string} topic - Topic name
 * @returns {Promise<Object>} Unsubscription result
 */
export const unsubscribeFromTopic = async (userId, topic) => {
  try {
    if (!admin) {
      throw new Error('Firebase Admin SDK not initialized');
    }

    const deviceTokens = await prisma.deviceToken.findMany({
      where: {
        userId,
        isActive: true,
      },
      select: {
        fcmToken: true,
      },
    });

    if (deviceTokens.length === 0) {
      return { success: true, message: 'No active devices to unsubscribe' };
    }

    const tokens = deviceTokens.map(dt => dt.fcmToken);
    const response = await admin.messaging().unsubscribeFromTopic(tokens, topic);

    logger.info(`User ${userId} unsubscribed from topic ${topic}: ${response.successCount} success, ${response.failureCount} failed`);

    return {
      success: true,
      successCount: response.successCount,
      failureCount: response.failureCount,
    };
  } catch (error) {
    logger.error('Unsubscribe from topic error:', error);
    throw error;
  }
};