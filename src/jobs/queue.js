import Bull from 'bull';
import { config } from '../../config/index.js';

// Redis connection configuration
const redisConfig = {
  host: config.redis.host,
  port: config.redis.port,
  password: config.redis.password,
  maxRetriesPerRequest: 3,
  retryDelayOnFailover: 100,
};

// Create queues
export const deliveryQueue = new Bull('delivery-queue', { redis: redisConfig });
export const notificationQueue = new Bull('notification-queue', { redis: redisConfig });
export const locationQueue = new Bull('location-queue', { redis: redisConfig });

// Configure default job options
const defaultJobOptions = {
  removeOnComplete: 10,
  removeOnFail: 5,
  attempts: 3,
  backoff: {
    type: 'exponential',
    delay: 2000,
  },
};

// Apply default options to queues
deliveryQueue.setDefaultOptions(defaultJobOptions);
notificationQueue.setDefaultOptions(defaultJobOptions);
locationQueue.setDefaultOptions(defaultJobOptions);

// Queue event handlers
deliveryQueue.on('completed', (job, result) => {
  console.log(`Delivery job ${job.id} completed:`, result);
});

deliveryQueue.on('failed', (job, err) => {
  console.error(`Delivery job ${job.id} failed:`, err);
});

notificationQueue.on('completed', (job, result) => {
  console.log(`Notification job ${job.id} completed:`, result);
});

notificationQueue.on('failed', (job, err) => {
  console.error(`Notification job ${job.id} failed:`, err);
});

locationQueue.on('completed', (job, result) => {
  console.log(`Location job ${job.id} completed:`, result);
});

locationQueue.on('failed', (job, err) => {
  console.error(`Location job ${job.id} failed:`, err);
});

// Export queues
export { Bull };
export default {
  deliveryQueue,
  notificationQueue,
  locationQueue,
};