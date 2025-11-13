import { logger } from '../utils/logger.js';
import { v4 as uuidv4 } from 'uuid';

/**
 * Request logging middleware
 * Logs all HTTP requests with comprehensive information
 */
export const requestLogger = (req, res, next) => {
  const start = Date.now();
  
  // Generate unique request ID
  req.id = uuidv4();

  // Extract relevant information
  const logData = {
    requestId: req.id,
    method: req.method,
    url: req.originalUrl,
    path: req.path,
    query: req.query,
    ip: req.ip || req.connection.remoteAddress,
    userAgent: req.get('User-Agent'),
    contentType: req.get('Content-Type'),
    contentLength: req.get('Content-Length'),
    referer: req.get('Referer'),
    timestamp: new Date().toISOString(),
    // Add user info if authenticated
    ...(req.user && {
      userId: req.user.id,
      userRole: req.user.role,
      userEmail: req.user.email,
    }),
  };

  // Log the request
  logger.http('HTTP Request', logData);

  // Override res.end to log response
  const originalEnd = res.end;
  const originalWrite = res.write;
  let responseBody = '';

  res.write = function (chunk, encoding) {
    responseBody += chunk;
    originalWrite.call(res, chunk, encoding);
  };

  res.end = function (chunk, encoding) {
    const duration = Date.now() - start;
    const statusCode = res.statusCode;

    // Log the response
    logger.http('HTTP Response', {
      requestId: req.id,
      method: req.method,
      url: req.originalUrl,
      statusCode,
      duration: `${duration}ms`,
      contentLength: res.get('Content-Length'),
      // Add user info if authenticated
      ...(req.user && {
        userId: req.user.id,
        userRole: req.user.role,
      }),
      // Add response size info
      responseSize: responseBody.length,
    });

    // Log slow requests (> 1 second)
    if (duration > 1000) {
      logger.warn('Slow request detected', {
        requestId: req.id,
        method: req.method,
        url: req.originalUrl,
        duration: `${duration}ms`,
      });
    }

    // Log error responses
    if (statusCode >= 400) {
      logger.warn('HTTP Error Response', {
        requestId: req.id,
        method: req.method,
        url: req.originalUrl,
        statusCode,
        duration: `${duration}ms`,
        ...(req.user && {
          userId: req.user.id,
          userRole: req.user.role,
        }),
      });
    }

    originalEnd.call(res, chunk, encoding);
  };

  next();
};

/**
 * Enhanced request logger with more details
 * Use this for debugging and monitoring
 */
export const enhancedRequestLogger = (req, res, next) => {
  const start = Date.now();
  
  // Generate unique request ID
  req.id = uuidv4();

  // Extract comprehensive information
  const logData = {
    requestId: req.id,
    method: req.method,
    url: req.originalUrl,
    path: req.path,
    query: req.query,
    headers: {
      'content-type': req.get('Content-Type'),
      'user-agent': req.get('User-Agent'),
      'accept': req.get('Accept'),
      'accept-language': req.get('Accept-Language'),
      'authorization': req.get('Authorization') ? '[REDACTED]' : undefined,
    },
    ip: req.ip || req.connection.remoteAddress,
    forwardedFor: req.get('X-Forwarded-For'),
    realIp: req.get('X-Real-IP'),
    timestamp: new Date().toISOString(),
    // Add user info if authenticated
    ...(req.user && {
      userId: req.user.id,
      userRole: req.user.role,
      userEmail: req.user.email,
    }),
  };

  // Log the request
  logger.http('HTTP Request Enhanced', logData);

  // Override res.end to log response
  const originalEnd = res.end;
  
  res.end = function (chunk, encoding) {
    const duration = Date.now() - start;
    const statusCode = res.statusCode;

    // Log the response
    logger.http('HTTP Response Enhanced', {
      requestId: req.id,
      method: req.method,
      url: req.originalUrl,
      statusCode,
      duration: `${duration}ms`,
      responseHeaders: res.getHeaders(),
      // Add user info if authenticated
      ...(req.user && {
        userId: req.user.id,
        userRole: req.user.role,
      }),
    });

    originalEnd.call(res, chunk, encoding);
  };

  next();
};

/**
 * Security-focused request logger
 * Logs potential security issues
 */
export const securityLogger = (req, res, next) => {
  const securityData = {
    requestId: req.id || uuidv4(),
    ip: req.ip || req.connection.remoteAddress,
    userAgent: req.get('User-Agent'),
    suspiciousPatterns: [],
    timestamp: new Date().toISOString(),
  };

  // Check for suspicious patterns
  const suspiciousPatterns = [];

  // Check for common attack patterns in URL
  const suspiciousUrlPatterns = [
    /\.\./,  // Path traversal
    /<script/i,  // XSS attempt
    /union.*select/i,  // SQL injection
    /drop.*table/i,  // SQL injection
    /exec\(/i,  // Command injection
  ];

  suspiciousUrlPatterns.forEach(pattern => {
    if (pattern.test(req.originalUrl)) {
      suspiciousPatterns.push('URL_INJECTION');
    }
  });

  // Check for suspicious headers
  const suspiciousHeaders = {
    'X-Forwarded-For': req.get('X-Forwarded-For'),
    'X-Real-IP': req.get('X-Real-IP'),
    'X-Forwarded-Host': req.get('X-Forwarded-Host'),
    'X-Forwarded-Proto': req.get('X-Forwarded-Proto'),
  };

  // Check for bot/user-agent patterns
  const botPatterns = [
    /bot/i,
    /crawler/i,
    /spider/i,
    /scraper/i,
  ];

  if (botPatterns.some(pattern => pattern.test(req.get('User-Agent') || ''))) {
    suspiciousPatterns.push('BOT_DETECTED');
  }

  // Log if suspicious patterns found
  if (suspiciousPatterns.length > 0) {
    securityData.suspiciousPatterns = suspiciousPatterns;
    securityData.headers = suspiciousHeaders;
    securityData.url = req.originalUrl;
    securityData.method = req.method;

    logger.warn('Security Alert', securityData);
  }

  next();
};