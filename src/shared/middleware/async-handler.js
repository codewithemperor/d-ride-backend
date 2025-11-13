import { logger } from '../utils/logger.js';

/**
 * Async error handler wrapper
 * Wraps async route handlers to catch errors and pass them to error middleware
 * @param {Function} fn - Async route handler function
 * @returns {Function} Wrapped middleware function
 */
export const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next))
      .catch(next);
  };
};

/**
 * Async error handler with error logging
 * Enhanced version with better error handling
 */
export const asyncHandlerWithErrorLogging = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next))
      .catch(error => {
        // Log the error with context
        logger.error('Async handler error:', {
          error: error.message,
          stack: error.stack,
          url: req.originalUrl,
          method: req.method,
          ip: req.ip,
          userAgent: req.get('User-Agent'),
          userId: req.user?.id,
          userRole: req.user?.role,
          timestamp: new Date().toISOString(),
        });

        // Pass error to next middleware
        next(error);
      });
  };
};

/**
 * Async handler with timeout
 * Wraps async function with timeout support
 */
export const asyncHandlerWithTimeout = (fn, timeoutMs = 30000) => {
  return (req, res, next) => {
    let timeoutId;
    
    const timeoutPromise = new Promise((_, reject) => {
      timeoutId = setTimeout(() => {
        reject(new Error('Request timeout'));
      }, timeoutMs);
    });

    Promise.race([
      Promise.resolve(fn(req, res, next)),
      timeoutPromise
    ])
    .catch(error => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      
      if (error.message === 'Request timeout') {
        logger.warn('Request timeout:', {
          url: req.originalUrl,
          method: req.method,
          timeout: timeoutMs,
          ip: req.ip,
        });
        
        // Send timeout response
        return res.status(408).json({
          success: false,
          message: 'Request timeout',
          error: {
            code: 'TIMEOUT',
            timeout: timeoutMs,
          },
        });
      }
      
      next(error);
    });
  };
};

/**
 * Async handler with retry logic
 * Wraps async function with retry capability
 */
export const asyncHandlerWithRetry = (fn, maxRetries = 3) => {
  return (req, res, next) => {
    let retries = 0;
    
    const attemptRequest = async () => {
      try {
        await fn(req, res, next);
      } catch (error) {
        retries++;
        
        if (retries <= maxRetries && isRetryableError(error)) {
          logger.warn(`Retrying request (attempt ${retries}/${maxRetries}):`, {
            error: error.message,
            url: req.originalUrl,
            method: req.method,
          });
          
          // Wait before retrying
          setTimeout(attemptRequest, 1000 * retries);
        } else {
          logger.error('Request failed after retries:', {
            error: error.message,
            retries,
            url: req.originalUrl,
            method: req.method,
          });
          
          next(error);
        }
      }
    };
    
    attemptRequest();
  };
};

/**
 * Check if error is retryable
 */
const isRetryableError = (error) => {
  // Define retryable error conditions
  const retryableErrors = [
    'ECONNRESET',
    'ECONNREFUSED',
    'ETIMEDOUT',
    'ENOTFOUND',
    'EAI_AGAIN',
    'NETWORK_ERROR',
    'TIMEOUT',
  ];
  
  return retryableErrors.some(retryableError => 
    error.code === retryableError || 
    error.message?.includes(retryableError)
  );
};

/**
 * Async handler with request context
 * Wraps async function and adds context to request
 */
export const asyncHandlerWithContext = (fn, contextFn) => {
  return (req, res, next) => {
    // Add context to request
    req.context = contextFn(req);
    
    Promise.resolve(fn(req, res, next))
      .catch(error => {
        logger.error('Async handler with context error:', {
          error: error.message,
          context: req.context,
          url: req.originalUrl,
          method: req.method,
        });
        
        next(error);
      });
  };
};

/**
 * Async handler with validation
 * Combines async handling with validation
 */
export const asyncHandlerWithValidation = (fn, schema, source = 'body') => {
  return (req, res, next) => {
    try {
      // Validate first
      const { error, value } = schema.validate(req[source], {
        abortEarly: false,
        allowUnknown: false,
        stripUnknown: true,
      });

      if (error) {
        const validationError = new ValidationError('Validation failed');
        validationError.details = error.details.map(detail => ({
          field: detail.path?.join('.') || 'unknown',
          message: detail.message,
        }));
        
        return next(validationError);
      }

      // Replace source data with validated data
      req[source] = value;
      
      // Execute async function
      Promise.resolve(fn(req, res, next))
        .catch(next);
    } catch (error) {
      logger.error('Async handler with validation error:', error);
      next(error);
    }
  };
};

/**
 * Batch async handler
 * Handles multiple async operations
 */
export const batchAsyncHandler = (operations) => {
  return (req, res, next) => {
    Promise.all(operations.map(op => op(req)))
      .then(results => {
        req.batchResults = results;
        next();
      })
      .catch(error => {
        logger.error('Batch async handler error:', error);
        next(error);
      });
  };
};

/**
 * Async handler with performance monitoring
 * Wraps async function with performance tracking
 */
export const asyncHandlerWithPerfMonitoring = (fn) => {
  return (req, res, next) => {
    const startTime = Date.now();
    const startMemory = process.memoryUsage();
    
    Promise.resolve(fn(req, res, next))
      .then(() => {
        const endTime = Date.now();
        const endMemory = process.memoryUsage();
        const duration = endTime - startTime;
        
        // Log performance metrics
        logger.info('Request performance:', {
          url: req.originalUrl,
          method: req.method,
          duration: `${duration}ms`,
          memoryUsage: {
            start: startMemory,
            end: endMemory,
            delta: {
              rss: endMemory.rss - startMemory.rss,
              heapUsed: endMemory.heapUsed - startMemory.heapUsed,
            },
          },
        });
      })
      .catch(error => {
        const endTime = Date.now();
        const duration = endTime - startTime;
        
        logger.error('Request performance (error):', {
          url: req.originalUrl,
          method: req.method,
          duration: `${duration}ms`,
          error: error.message,
        });
        
        next(error);
      });
  };
};