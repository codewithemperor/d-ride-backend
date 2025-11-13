import { notificationQueue } from '../../jobs/queue.js';
import { sendToUser, sendToMultipleUsers } from './channels/push.channel.js';
import { sendEmail, sendTemplateEmail } from './channels/email.channel.js';
import { sendSms } from './channels/sms.channel.js';
import { logger } from '../../shared/utils/logger.js';

/**
 * Process send notification job
 * Handles background notification processing
 */
export const processSendNotification = async (job) => {
  try {
    const { userId, notification, channels } = job.data;

    logger.info(`Processing notification job for user ${userId}, channels: ${channels.join(', ')}`);

    const results = {
      success: true,
      userId,
      channels: {},
      notification: {
        type: notification.type || 'GENERAL',
        title: notification.title,
        body: notification.body,
      },
    };

    // Process each channel
    for (const channel of channels) {
      try {
        let channelResult;

        switch (channel) {
          case 'PUSH':
            channelResult = await sendToUser(userId, notification);
            break;
          case 'EMAIL':
            // For email, we need user's email address
            // This would be fetched from database in a real implementation
            channelResult = await sendEmail(
              'user@example.com', // Would be fetched from DB
              notification.title,
              notification.htmlContent || notification.body,
              notification.textContent || notification.body
            );
            break;
          case 'SMS':
            // For SMS, we need user's phone number
            channelResult = await sendSms(
              '+2341234567890', // Would be fetched from DB
              notification.body
            );
            break;
          default:
            channelResult = { success: false, message: 'Unsupported channel' };
        }

        results.channels[channel] = channelResult;
        
        if (channelResult.success) {
          logger.info(`Successfully sent ${channel} notification to user ${userId}`);
        } else {
          logger.warn(`Failed to send ${channel} notification to user ${userId}: ${channelResult.message}`);
        }
      } catch (error) {
        logger.error(`Error sending ${channel} notification to user ${userId}:`, error);
        results.channels[channel] = { success: false, error: error.message };
        
        // Don't throw error here, continue with other channels
        // But mark job as failed if all channels fail
      }
    }

    // Check if at least one channel succeeded
    const successfulChannels = Object.values(results.channels).filter(result => result.success);
    
    if (successfulChannels.length === 0) {
      throw new Error('All notification channels failed');
    }

    logger.info(`Notification job completed for user ${userId}. Successful channels: ${successfulChannels.length}`);
    return results;
  } catch (error) {
    logger.error('Process send notification job error:', error);
    throw error;
  }
};

/**
 * Process bulk notification job
 * Handles sending notifications to multiple users
 */
export const processBulkNotification = async (job) => {
  try {
    const { userIds, notification, channels } = job.data;

    logger.info(`Processing bulk notification job for ${userIds.length} users`);

    const results = {
      success: true,
      total: userIds.length,
      successful: 0,
      failed: 0,
      details: [],
    };

    // Send to each user
    for (const userId of userIds) {
      try {
        const userResult = await processSendNotification({
          data: { userId, notification, channels },
        });

        if (userResult.success) {
          results.successful++;
        } else {
          results.failed++;
        }

        results.details.push({
          userId,
          result: userResult,
        });
      } catch (error) {
        results.failed++;
        results.details.push({
          userId,
          error: error.message,
        });
      }
    }

    logger.info(`Bulk notification job completed. Success: ${results.successful}, Failed: ${results.failed}`);
    return results;
  } catch (error) {
    logger.error('Process bulk notification job error:', error);
    throw error;
  }
};

/**
 * Process scheduled notification job
 * Handles time-based notifications
 */
export const processScheduledNotification = async (job) => {
  try {
    const { userId, notification, scheduledTime } = job.data;

    logger.info(`Processing scheduled notification for user ${userId}, scheduled: ${scheduledTime}`);

    // Check if scheduled time has passed
    const now = new Date();
    const scheduled = new Date(scheduledTime);

    if (now < scheduled) {
      // Reschedule for later
      const delay = scheduled.getTime() - now.getTime();
      logger.info(`Rescheduling notification for ${delay}ms later`);
      
      await notificationQueue.add('send-notification', {
        userId,
        notification,
        channels: ['PUSH'],
      }, {
        delay,
      });
      
      return { rescheduled: true, delay };
    }

    // Send notification
    const result = await processSendNotification({
      data: { userId, notification, channels: ['PUSH'] },
    });

    return result;
  } catch (error) {
    logger.error('Process scheduled notification job error:', error);
    throw error;
  }
};

/**
 * Process notification cleanup job
 * Cleans up old notification logs
 */
export const processNotificationCleanup = async (job) => {
  try {
    const { daysOld = 30 } = job.data;

    logger.info(`Processing notification cleanup job for logs older than ${daysOld} days`);

    // Calculate cutoff date
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);

    // Delete old notification logs
    const { prisma } = await import('../../config/database.js');
    
    const result = await prisma.notificationLog.deleteMany({
      where: {
        createdAt: {
          lt: cutoffDate,
        },
        status: {
          in: ['SENT', 'READ'],
        },
      },
    });

    logger.info(`Notification cleanup completed. Deleted ${result.count} old notification logs`);
    return { deleted: result.count };
  } catch (error) {
    logger.error('Process notification cleanup job error:', error);
    throw error;
  }
};

// Register processors with the notification queue
notificationQueue.process('send-notification', processSendNotification);
notificationQueue.process('bulk-notification', processBulkNotification);
notificationQueue.process('scheduled-notification', processScheduledNotification);
notificationQueue.process('notification-cleanup', processNotificationCleanup);

// Configure job options
export const notificationJobOptions = {
  attempts: 3,
  backoff: {
    type: 'exponential',
    delay: 2000,
  },
  removeOnComplete: 24 * 60 * 60 * 1000, // 24 hours
  removeOnFail: 7 * 24 * 60 * 60 * 1000, // 7 days
};

export {
  processSendNotification,
  processBulkNotification,
  processScheduledNotification,
  processNotificationCleanup,
};