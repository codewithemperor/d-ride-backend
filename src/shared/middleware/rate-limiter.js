import rateLimit from 'express-rate-limit';
import { RedisStore } from 'rate-limit-redis';
import redis from '../../config/redis.js';
import { logger } from '../utils/logger.js';
import { errorResponse } from '../utils/response.js';

/**
 * Create a rate limiter middleware with Redis store
 * @param {Object} options - Rate limiter options
 * @returns {Function} Rate limiter middleware
 */
const createRateLimiter = (options = {}) => {
  const {
    windowMs = 15 * 60 * 1000, // 15 minutes
    max = 100, // max requests per window
    message = 'Too many requests, please try again later.',
    keyGenerator = (req) => req.ip, // default key generator
    skipSuccessfulRequests = false,
    skipFailedRequests = false,
  } = options;

  return rateLimit({
    store: new RedisStore({
      client: redis,
      prefix: 'rl:',
      expiry: Math.ceil(windowMs / 1000),
    }),
    windowMs,
    max,
    message: {
      success: false,
      message,
      retryAfter: Math.ceil(windowMs / 1000),
    },
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator,
    skipSuccessfulRequests,
    skipFailedRequests,
    handler: (req, res) => {
      logger.warn('Rate limit exceeded:', {
        ip: req.ip,
        url: req.originalUrl,
        method: req.method,
        userAgent: req.get('User-Agent'),
        userId: req.user?.id,
        userRole: req.user?.role,
        windowMs,
        max,
      });

      // Use our error response format
      return errorResponse(res, message, 429);
    },
  });
};

/**
 * General API rate limiter
 * Limits requests per IP address
 */
export const apiRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per 15 minutes
  message: 'Too many requests from this IP, please try again after 15 minutes.',
});

/**
 * Authentication rate limiter
 * Stricter limits for auth endpoints
 */
export const authRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 requests per 15 minutes for auth endpoints
  message: 'Too many authentication attempts, please try again after 15 minutes.',
  keyGenerator: (req) => `auth:${req.ip}`, // Separate counter for auth
});

/**
 * Password reset rate limiter
 * Very strict limits for password reset
 */
export const passwordResetRateLimiter = createRateLimiter({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3, // 3 password reset requests per hour
  message: 'Too many password reset attempts, please try again after 1 hour.',
  keyGenerator: (req) => `password_reset:${req.ip}`,
});

/**
 * File upload rate limiter
 * Limits file upload requests
 */
export const uploadRateLimiter = createRateLimiter({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // 10 uploads per hour
  message: 'Too many file uploads, please try again after 1 hour.',
  keyGenerator: (req) => `upload:${req.ip}`,
});

/**
 * User-based rate limiter
 * Limits requests per authenticated user
 */
export const userRateLimiter = createRateLimiter({
  windowMs: 60 * 1000, // 1 minute
  max: 30, // 30 requests per minute per user
  message: 'Too many requests, please slow down.',
  keyGenerator: (req) => {
    // Use user ID if authenticated, otherwise IP
    return req.user ? `user:${req.user.id}` : `ip:${req.ip}`;
  },
});

/**
 * Driver-specific rate limiter
 * Different limits for drivers
 */
export const driverRateLimiter = createRateLimiter({
  windowMs: 60 * 1000, // 1 minute
  max: 20, // 20 requests per minute for drivers
  message: 'Too many requests, please slow down.',
  keyGenerator: (req) => {
    return req.user?.role === 'DRIVER' ? `driver:${req.user.id}` : `ip:${req.ip}`;
  },
});

/**
 * KYC upload rate limiter
 * Limits KYC document uploads
 */
export const kycUploadRateLimiter = createRateLimiter({
  windowMs: 24 * 60 * 60 * 1000, // 24 hours
  max: 5, // 5 KYC uploads per 24 hours
  message: 'Too many KYC upload attempts, please try again after 24 hours.',
  keyGenerator: (req) => {
    return req.user ? `kyc:${req.user.id}` : `ip:${req.ip}`;
  },
});

/**
 * Notification rate limiter
 * Limits notification sending
 */
export const notificationRateLimiter = createRateLimiter({
  windowMs: 60 * 1000, // 1 minute
  max: 10, // 10 notifications per minute
  message: 'Too many notification requests, please try again later.',
  keyGenerator: (req) => {
    return req.user ? `notification:${req.user.id}` : `ip:${req.ip}`;
  },
});

/**
 * Order creation rate limiter
 * Limits order creation requests
 */
export const orderCreationRateLimiter = createRateLimiter({
  windowMs: 60 * 1000, // 1 minute
  max: 10, // 10 orders per minute
  message: 'Too many order creation attempts, please try again later.',
  keyGenerator: (req) => {
    return req.user ? `order:${req.user.id}` : `ip:${req.ip}`;
  },
});

/**
 * Dynamic rate limiter factory
 * Creates rate limiter with custom options
 */
export const createCustomRateLimiter = (options) => {
  return createRateLimiter(options);
};

/**
 * Rate limiter middleware that applies different limits based on user role
 */
export const roleBasedRateLimiter = (req, res, next) => {
  let limiter;

  // Apply different limits based on user role
  if (req.user?.role === 'DRIVER') {
    limiter = driverRateLimiter;
  } else if (req.user?.role === 'USER') {
    limiter = userRateLimiter;
  } else {
    limiter = apiRateLimiter;
  }

  return limiter(req, res, next);
};

/**
 * Rate limiter with progressive delays
 * Increases delay for repeated violations
 */
export const progressiveRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  message: 'Rate limit exceeded. Wait time increased due to repeated violations.',
  // This would require custom implementation for progressive delays
  // For now, using standard rate limiting
});

/**
 * Rate limiter status checker
 * Returns current rate limit status for a key
 */
export const getRateLimitStatus = async (key) => {
  try {
    const redisKey = `rl:${key}`;
    const remaining = await redis.get(redisKey);
    
    return {
      key,
      remaining: remaining ? parseInt(remaining) : null,
      limited: remaining === null || parseInt(remaining) <= 0,
    };
  } catch (error) {
    logger.error('Get rate limit status error:', error);
    return null;
  }
};

/**
 * Reset rate limit for a specific key
 */
export const resetRateLimit = async (key) => {
  try {
    const redisKey = `rl:${key}`;
    await redis.del(redisKey);
    
    logger.info(`Rate limit reset for key: ${key}`);
    return true;
  } catch (error) {
    logger.error('Reset rate limit error:', error);
    return false;
  }
};