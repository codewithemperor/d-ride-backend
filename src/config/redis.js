import Redis from 'ioredis';
import { logger } from '../shared/utils/logger.js';

const redisConfig = {
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT) || 6379,
  password: process.env.REDIS_PASSWORD || null,
  retryDelayOnFailover: 100,
  maxRetriesPerRequest: 3,
  lazyConnect: true,
  connectTimeout: 10000,
  commandTimeout: 5000,
};

const redis = new Redis(redisConfig);

// Redis event handlers
redis.on('connect', () => {
  logger.info('Redis connected successfully');
});

redis.on('error', (error) => {
  logger.error('Redis connection error:', error);
});

redis.on('close', () => {
  logger.warn('Redis connection closed');
});

redis.on('reconnecting', () => {
  logger.info('Redis reconnecting...');
});

// Helper functions
export const setWithExpiry = async (key, value, ttlSeconds) => {
  try {
    if (typeof value === 'object') {
      value = JSON.stringify(value);
    }
    await redis.setex(key, ttlSeconds, value);
    return true;
  } catch (error) {
    logger.error('Redis setWithExpiry error:', error);
    return false;
  }
};

export const getJSON = async (key) => {
  try {
    const value = await redis.get(key);
    if (value === null) return null;
    return JSON.parse(value);
  } catch (error) {
    logger.error('Redis getJSON error:', error);
    return null;
  }
};

export const deletePattern = async (pattern) => {
  try {
    const keys = await redis.keys(pattern);
    if (keys.length > 0) {
      await redis.del(...keys);
    }
    return keys.length;
  } catch (error) {
    logger.error('Redis deletePattern error:', error);
    return 0;
  }
};

export const deleteKey = async (key) => {
  try {
    await redis.del(key);
    return true;
  } catch (error) {
    logger.error('Redis deleteKey error:', error);
    return false;
  }
};

export const exists = async (key) => {
  try {
    const result = await redis.exists(key);
    return result === 1;
  } catch (error) {
    logger.error('Redis exists error:', error);
    return false;
  }
};

export const ttl = async (key) => {
  try {
    return await redis.ttl(key);
  } catch (error) {
    logger.error('Redis ttl error:', error);
    return -1;
  }
};

// Graceful shutdown
process.on('beforeExit', async () => {
  await redis.quit();
  logger.info('Redis disconnected');
});

export default redis;