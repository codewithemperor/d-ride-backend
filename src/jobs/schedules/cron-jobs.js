import cron from 'node-cron';
import { checkStalePendingOrders } from '../processors/auto-dispute.processor.js';
import { cleanupOldLocations } from '../processors/location-archive.processor.js';
import {
  calculateDailyMetrics,
  calculateWeeklyMetrics,
  calculateMonthlyMetrics,
} from '../processors/metrics.processor.js';
import { logger } from '../../shared/utils/logger.js';

let scheduledJobs = [];

/**
 * Start all scheduled cron jobs
 */
export const startCronJobs = () => {
  try {
    logger.info('Starting cron jobs');

    // Hourly: Check for stale pending orders
    const staleOrdersJob = cron.schedule(
      '0 * * * *',
      async () => {
        try {
          logger.info('Running hourly stale orders check');
          await checkStalePendingOrders();
        } catch (error) {
          logger.error('Stale orders check failed:', error);
        }
      },
      {
        scheduled: false,
      }
    );

    // Every 5 minutes: Archive active driver locations
    const locationArchiveJob = cron.schedule(
      '*/5 * * * *',
      async () => {
        try {
          logger.info('Running location archival');
          // TODO: Implement location archival logic
          // This would get active driver locations from Redis and queue archival jobs
        } catch (error) {
          logger.error('Location archival failed:', error);
        }
      },
      {
        scheduled: false,
      }
    );

    // Daily at midnight: Reset driver metrics and calculate daily metrics
    const dailyMetricsJob = cron.schedule(
      '0 0 * * *',
      async () => {
        try {
          logger.info('Running daily metrics calculation');
          await calculateDailyMetrics();
        } catch (error) {
          logger.error('Daily metrics calculation failed:', error);
        }
      },
      {
        scheduled: false,
      }
    );

    // Weekly on Sunday at 2 AM: Calculate weekly metrics
    const weeklyMetricsJob = cron.schedule(
      '0 2 * * 0',
      async () => {
        try {
          logger.info('Running weekly metrics calculation');
          await calculateWeeklyMetrics();
        } catch (error) {
          logger.error('Weekly metrics calculation failed:', error);
        }
      },
      {
        scheduled: false,
      }
    );

    // Monthly on 1st at 3 AM: Calculate monthly metrics
    const monthlyMetricsJob = cron.schedule(
      '0 3 1 * *',
      async () => {
        try {
          logger.info('Running monthly metrics calculation');
          await calculateMonthlyMetrics();
        } catch (error) {
          logger.error('Monthly metrics calculation failed:', error);
        }
      },
      {
        scheduled: false,
      }
    );

    // Every 6 hours: Cleanup old location data
    const locationCleanupJob = cron.schedule(
      '0 */6 * * *',
      async () => {
        try {
          logger.info('Running location cleanup');
          await cleanupOldLocations(90); // Clean up locations older than 90 days
        } catch (error) {
          logger.error('Location cleanup failed:', error);
        }
      },
      {
        scheduled: false,
      }
    );

    // Every Sunday at 4 AM: Cleanup old metrics data
    const metricsCleanupJob = cron.schedule(
      '0 4 * * 0',
      async () => {
        try {
          logger.info('Running metrics cleanup');
          // TODO: Implement metrics cleanup
          // await cleanupOldMetrics(365); // Clean up metrics older than 1 year
        } catch (error) {
          logger.error('Metrics cleanup failed:', error);
        }
      },
      {
        scheduled: false,
      }
    );

    // Start all jobs
    const jobs = [
      { name: 'staleOrders', job: staleOrdersJob },
      { name: 'locationArchive', job: locationArchiveJob },
      { name: 'dailyMetrics', job: dailyMetricsJob },
      { name: 'weeklyMetrics', job: weeklyMetricsJob },
      { name: 'monthlyMetrics', job: monthlyMetricsJob },
      { name: 'locationCleanup', job: locationCleanupJob },
      { name: 'metricsCleanup', job: metricsCleanupJob },
    ];

    jobs.forEach(({ name, job }) => {
      job.start();
      scheduledJobs.push({ name, job });
      logger.info(`Started cron job: ${name}`);
    });

    logger.info(`Started ${scheduledJobs.length} cron jobs`);

    return scheduledJobs;
  } catch (error) {
    logger.error('Failed to start cron jobs:', error);
    throw error;
  }
};

/**
 * Stop all scheduled cron jobs
 */
export const stopCronJobs = () => {
  try {
    logger.info('Stopping all cron jobs');

    scheduledJobs.forEach(({ name, job }) => {
      job.stop();
      logger.info(`Stopped cron job: ${name}`);
    });

    scheduledJobs = [];
    logger.info('All cron jobs stopped');
  } catch (error) {
    logger.error('Failed to stop cron jobs:', error);
    throw error;
  }
};

/**
 * Get status of all scheduled jobs
 */
export const getCronJobsStatus = () => {
  return scheduledJobs.map(({ name, job }) => ({
    name,
    running: job.running,
    scheduled: job.scheduled,
    cronExpression: job.cronExpression,
  }));
};

/**
 * Restart a specific cron job
 * @param {string} jobName - Name of the job to restart
 */
export const restartCronJob = jobName => {
  try {
    const jobConfig = scheduledJobs.find(({ name }) => name === jobName);

    if (!jobConfig) {
      throw new Error(`Cron job not found: ${jobName}`);
    }

    jobConfig.job.stop();
    jobConfig.job.start();

    logger.info(`Restarted cron job: ${jobName}`);
    return { success: true, message: `Cron job ${jobName} restarted` };
  } catch (error) {
    logger.error(`Failed to restart cron job ${jobName}:`, error);
    throw error;
  }
};
