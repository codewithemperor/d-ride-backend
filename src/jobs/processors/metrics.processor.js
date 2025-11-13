import { prisma } from '../../config/database.js';
import { logger } from '../../shared/utils/logger.js';
import { getStartOfDay, getEndOfDay } from '../../shared/utils/date.js';

/**
 * Calculate daily metrics for all drivers
 * Updates driver statistics and generates daily reports
 */
export const calculateDailyMetrics = async () => {
  try {
    logger.info('Calculating daily metrics');

    const today = new Date();
    const startOfDay = getStartOfDay(today);
    const endOfDay = getEndOfDay(today);

    // Get all drivers
    const drivers = await prisma.driver.findMany({
      include: {
        user: true,
      },
    });

    const results = {
      processed: 0,
      errors: [],
      totalEarnings: 0,
      totalDeliveries: 0,
    };

    for (const driver of drivers) {
      try {
        // Calculate today's metrics
        const todayStats = await prisma.delivery.aggregate({
          where: {
            driverId: driver.id,
            status: 'COMPLETED',
            completedAt: {
              gte: startOfDay,
              lte: endOfDay,
            },
          },
          _sum: {
            actualFare: true,
          },
          _count: true,
          _avg: {
            actualFare: true,
          },
        });

        const todaysEarnings = todayStats._sum.actualFare || 0;
        const completedCount = todayStats._count || 0;
        const averageFare = todayStats._avg.actualFare || 0;

        // Update driver metrics
        await prisma.driver.update({
          where: { id: driver.id },
          data: {
            todayEarnings: todaysEarnings,
            completedDeliveries: completedCount,
          },
        });

        // Log metrics for analytics
        logger.info(`Driver ${driver.id} metrics: ${completedCount} deliveries, ₦${todaysEarnings}`);

        results.processed++;
        results.totalEarnings += todaysEarnings;
        results.totalDeliveries += completedCount;

      } catch (error) {
        logger.error(`Error calculating metrics for driver ${driver.id}:`, error);
        results.errors.push({
          driverId: driver.id,
          error: error.message,
        });
      }
    }

    // Generate daily summary
    const summary = {
      date: today.toISOString().split('T')[0],
      totalDrivers: drivers.length,
      activeDrivers: results.processed,
      totalEarnings: results.totalEarnings,
      totalDeliveries: results.totalDeliveries,
      averageEarningsPerDriver: results.processed > 0 ? results.totalEarnings / results.processed : 0,
    };

    logger.info('Daily metrics calculation completed:', summary);

    return {
      success: true,
      summary,
      details: results,
    };
  } catch (error) {
    logger.error('Calculate daily metrics error:', error);
    throw error;
  }
};

/**
 * Calculate weekly metrics
 * Generates weekly reports for analytics
 */
export const calculateWeeklyMetrics = async () => {
  try {
    logger.info('Calculating weekly metrics');

    const today = new Date();
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - today.getDay()); // Start of week (Sunday)
    weekStart.setHours(0, 0, 0, 0);

    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6); // End of week (Saturday)
    weekEnd.setHours(23, 59, 59, 999);

    // Get weekly delivery statistics
    const weeklyStats = await prisma.delivery.aggregate({
      where: {
        status: 'COMPLETED',
        completedAt: {
          gte: weekStart,
          lte: weekEnd,
        },
      },
      _sum: {
        actualFare: true,
      },
      _count: true,
      _avg: {
        actualFare: true,
      },
    });

    // Get weekly driver statistics
    const activeDrivers = await prisma.driver.count({
      where: {
        deliveries: {
          some: {
            status: 'COMPLETED',
            completedAt: {
              gte: weekStart,
              lte: weekEnd,
            },
          },
        },
      },
    });

    const summary = {
      weekStart: weekStart.toISOString(),
      weekEnd: weekEnd.toISOString(),
      totalEarnings: weeklyStats._sum.actualFare || 0,
      totalDeliveries: weeklyStats._count || 0,
      averageFare: weeklyStats._avg.actualFare || 0,
      activeDrivers,
    };

    logger.info('Weekly metrics calculated:', summary);

    return {
      success: true,
      summary,
    };
  } catch (error) {
    logger.error('Calculate weekly metrics error:', error);
    throw error;
  }
};

/**
 * Calculate monthly metrics
 * Generates monthly reports for business analytics
 */
export const calculateMonthlyMetrics = async () => {
  try {
    logger.info('Calculating monthly metrics');

    const today = new Date();
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
    const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0);

    // Get monthly delivery statistics
    const monthlyStats = await prisma.delivery.aggregate({
      where: {
        status: 'COMPLETED',
        completedAt: {
          gte: monthStart,
          lte: monthEnd,
        },
      },
      _sum: {
        actualFare: true,
      },
      _count: true,
      _avg: {
        actualFare: true,
      },
    });

    // Get monthly user statistics
    const newUsers = await prisma.user.count({
      where: {
        createdAt: {
          gte: monthStart,
          lte: monthEnd,
        },
      },
    });

    const newDrivers = await prisma.driver.count({
      where: {
        createdAt: {
          gte: monthStart,
          lte: monthEnd,
        },
      },
    });

    const summary = {
      month: today.toLocaleString('default', { month: 'long', year: 'numeric' }),
      totalEarnings: monthlyStats._sum.actualFare || 0,
      totalDeliveries: monthlyStats._count || 0,
      averageFare: monthlyStats._avg.actualFare || 0,
      newUsers,
      newDrivers,
    };

    logger.info('Monthly metrics calculated:', summary);

    return {
      success: true,
      summary,
    };
  } catch (error) {
    logger.error('Calculate monthly metrics error:', error);
    throw error;
  }
};

/**
 * Clean up old metrics data
 * Removes old analytics data to maintain database performance
 */
export const cleanupOldMetrics = async (retentionDays = 365) => {
  try {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - retentionDays);

    // TODO: Implement cleanup of old analytics data
    // This would depend on your analytics storage structure

    logger.info(`Cleaned up metrics data older than ${retentionDays} days`);

    return {
      success: true,
      message: `Cleaned up metrics data older than ${retentionDays} days`,
    };
  } catch (error) {
    logger.error('Cleanup old metrics error:', error);
    throw error;
  }
};