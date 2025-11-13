import Redis from 'ioredis';
import { logger } from '../shared/utils/logger.js';

// Redis configuration for Redis Cloud
const redisConfig = {
  host: process.env.REDIS_HOST,
  port: parseInt(process.env.REDIS_PORT) || 6379,
  username: process.env.REDIS_USERNAME || 'default',
  password: process.env.REDIS_PASSWORD,
  retryDelayOnFailover: 100,
  maxRetriesPerRequest: 3,
  lazyConnect: true,
  connectTimeout: 10000,
  commandTimeout: 5000,
  // Enable TLS for Redis Cloud
  tls: {},
  // Connection options for Redis Cloud
  family: 4, // Force IPv4
  keepAlive: true,
  keepAliveInitialDelay: 300000, // 5 minutes
  enableReadyCheck: true,
  maxRetriesPerRequest: 3,
};

// Alternative: Use Redis URL if provided
const redisUrl = process.env.REDIS_URL;
const redis = redisUrl
  ? new Redis(redisUrl, {
      tls: {},
      retryDelayOnFailover: 100,
      maxRetriesPerRequest: 3,
    })
  : new Redis(redisConfig);

// Redis event handlers
redis.on('connect', () => {
  logger.info('✅ Redis connected successfully');
});

redis.on('ready', () => {
  logger.info('✅ Redis is ready to accept commands');
});

redis.on('error', error => {
  logger.error('❌ Redis connection error:', error);
});

redis.on('close', () => {
  logger.warn('⚠️  Redis connection closed');
});

redis.on('reconnecting', () => {
  logger.info('🔄 Redis reconnecting...');
});

redis.on('end', () => {
  logger.info('📴 Redis connection ended');
});

// Helper functions
export const setWithExpiry = async (key, value, ttlSeconds) => {
  try {
    if (typeof value === 'object') {
      value = JSON.stringify(value);
    }
    const result = await redis.setex(key, ttlSeconds, value);
    logger.debug(`✅ Redis SETEX: ${key}`);
    return result === 'OK';
  } catch (error) {
    logger.error('❌ Redis setWithExpiry error:', error);
    return false;
  }
};

export const getJSON = async key => {
  try {
    const value = await redis.get(key);
    if (value === null) return null;
    const parsed = JSON.parse(value);
    logger.debug(`✅ Redis GET: ${key}`);
    return parsed;
  } catch (error) {
    logger.error('❌ Redis getJSON error:', error);
    return null;
  }
};

export const deleteKey = async key => {
  try {
    const result = await redis.del(key);
    logger.debug(`✅ Redis DEL: ${key}`);
    return result > 0;
  } catch (error) {
    logger.error('❌ Redis deleteKey error:', error);
    return false;
  }
};

export const exists = async key => {
  try {
    const result = await redis.exists(key);
    logger.debug(`✅ Redis EXISTS: ${key}`);
    return result === 1;
  } catch (error) {
    logger.error('❌ Redis exists error:', error);
    return false;
  }
};

export const ttl = async key => {
  try {
    const result = await redis.ttl(key);
    logger.debug(`✅ Redis TTL: ${key}`);
    return result;
  } catch (error) {
    logger.error('❌ Redis ttl error:', error);
    return -1;
  }
};

// Additional utility functions
export const set = async (key, value) => {
  try {
    if (typeof value === 'object') {
      value = JSON.stringify(value);
    }
    const result = await redis.set(key, value);
    logger.debug(`✅ Redis SET: ${key}`);
    return result === 'OK';
  } catch (error) {
    logger.error('❌ Redis set error:', error);
    return false;
  }
};

export const get = async key => {
  try {
    const value = await redis.get(key);
    logger.debug(`✅ Redis GET: ${key}`);
    return value;
  } catch (error) {
    logger.error('❌ Redis get error:', error);
    return null;
  }
};

// Graceful shutdown
process.on('beforeExit', async () => {
  try {
    await redis.quit();
    logger.info('✅ Redis disconnected gracefully');
  } catch (error) {
    logger.error('❌ Redis disconnect error:', error);
  }
});

export default redis;
