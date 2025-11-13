import { notificationQueue } from '../../jobs/queue.js';
import { prisma } from '../../config/database.js';
import { logger } from '../../shared/utils/logger.js';

/**
 * Process KYC review notification job
 * Sends notification to all admin users about new KYC upload
 */
export const processKycReviewNotification = async (job) => {
  try {
    const { driverId, documentType } = job.data;

    // Fetch all admin users
    const adminUsers = await prisma.user.findMany({
      where: {
        role: 'ADMIN',
        isActive: true,
        isDeleted: false,
      },
      select: {
        id: true,
        fullName: true,
        email: true,
      },
    });

    if (adminUsers.length === 0) {
      logger.warn('No admin users found for KYC review notification');
      return;
    }

    // Fetch driver details
    const driver = await prisma.driver.findUnique({
      where: { userId: driverId },
      include: {
        user: {
          select: {
            fullName: true,
            email: true,
          },
        },
      },
    });

    if (!driver) {
      logger.error(`Driver not found for KYC review notification: ${driverId}`);
      return;
    }

    // TODO: Send notifications to all admins
    // This would use the notification service when implemented
    for (const admin of adminUsers) {
      logger.info(`KYC review notification sent to admin ${admin.fullName} (${admin.email})`);
      logger.info(`New ${documentType} uploaded by driver ${driver.user.fullName}`);
    }

    logger.info(`KYC review notification processed for driver ${driverId}, document: ${documentType}`);
  } catch (error) {
    logger.error('Process KYC review notification error:', error);
    throw error;
  }
};

// Register the processor with the notification queue
notificationQueue.process('kyc-review-notification', processKycReviewNotification);

export { processKycReviewNotification };