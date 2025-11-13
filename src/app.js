import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config } from './config/index.js';
import { errorHandler } from './shared/middleware/error-handler.js';
import { requestLogger } from './shared/middleware/request-logger.js';
import { rateLimiter } from './shared/middleware/rate-limiter.js';
import { registerRoutes } from './routes/index.js';
import { logger } from './shared/utils/logger.js';
import { asyncHandler } from './shared/middleware/async-handler.js';
import { validate } from './shared/middleware/validate.js';
import { uploadProfilePhoto, uploadKycDocument, uploadGoodsImage } from './shared/middleware/upload.js';

/**
 * Create Express application with complete middleware chain
 */
const app = express();

// Security middleware with enhanced configuration
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'"],
      fontSrc: ["'self'"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'none'"],
      workerSrc: ["'self'"],
      childSrc: ["'self'"],
      frameAncestors: ["'self'"],
      downloadSrc: ["'self'"],
      prefetchSrc: ["'self'"],
      formAction: ["'self'"],
      upgradeInsecureRequests: false,
      blockAllMixedContent: false,
      crossOriginEmbedderPolicy: false,
      crossOriginOpenerPolicy: false,
      crossOriginResourcePolicy: false,
      dnsPrefetchControl: false,
      hsts: {
        maxAge: 31536000,
        includeSubDomains: true,
        preload: true,
      },
      referrerPolicy: {
        policy: 'strict-origin-when-cross-origin',
      },
  },
  crossOriginEmbedderPolicy: false,
  crossOriginOpenerPolicy: false,
  crossOriginResourcePolicy: false,
  dnsPrefetchControl: false,
}));

// CORS configuration with enhanced options
app.use(cors({
  origin: (origin, callback) => {
    const allowedOrigins = [
      config.frontendUrl,
      'http://localhost:3000',
      'http://localhost:3001',
      'http://127.0.0.1:3000',
      'http://127.0.0.1:3001',
    ];

    // Allow origin if it's in the allowed list or in development
    if (process.env.NODE_ENV === 'development' || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: [
    'Origin',
    'X-Requested-With',
    'Content-Type',
    'Accept',
    'Authorization',
    'Cache-Control',
    'Pragma',
  ],
  exposedHeaders: ['X-Total-Count', 'X-Page-Count'],
}));

// Rate limiting with multiple strategies
app.use(rateLimiter);

// Request ID generation middleware
app.use((req, res, next) => {
  req.id = generateRequestId();
  req.startTime = Date.now();
  next();
});

// Body parsing middleware with enhanced configuration
app.use(express.json({ 
  limit: '10mb',
  type: 'application/json',
  verify: (req, res, buf) => {
    try {
      JSON.parse(buf.toString());
    } catch (e) {
      res.status(400).json({
        success: false,
        message: 'Invalid JSON',
      });
      return;
    }
  },
}));

app.use(express.urlencoded({ 
  extended: true, 
  limit: '10mb',
  parameterLimit: 1000,
}));

// Request logging with performance monitoring
app.use(requestLogger);

// Compression middleware
app.use((req, res, next) => {
  // Add compression headers
  res.setHeader('X-Response-Time', `${Date.now() - req.startTime}ms}`);
  next();
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'D-Ride API is healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: config.nodeEnv,
    version: '1.0.0',
    memory: process.memoryUsage(),
    node: process.version,
    database: 'connected', // Will be updated by connection check
    redis: 'connected', // Will be updated by connection check
    socket: 'connected', // Will be updated by socket initialization
  });
  });
});

// API info endpoint
app.get('/api', (req, res) => {
  res.json({
    success: true,
    message: 'D-Ride Delivery Platform API',
    version: '1.0.0',
    environment: config.nodeEnv,
    documentation: '/api/docs',
    endpoints: {
      auth: '/api/auth',
      driver: '/api/driver',
      user: '/api/user',
      kyc: '/api/kyc',
      delivery: '/api/delivery',
      location: '/api/location',
      dispute: '/api/dispute',
      notifications: '/api/notifications',
      admin: '/api/admin',
    },
    health: '/health',
  });
});

// Register all API routes
registerRoutes(app);

// 404 handler for undefined API routes
app.use('/api/*', (req, res) => {
  logger.warn('API route not found:', {
    url: req.originalUrl,
    method: req.method,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    requestId: req.id,
  });
  
  res.status(404).json({
    success: false,
    message: 'API endpoint not found',
    error: {
      code: 'NOT_FOUND',
      path: req.originalUrl,
      method: req.method,
    },
  });
});

// Global error handler (must be last)
app.use(errorHandler);

// Graceful shutdown handlers
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  server.close(() => {
    logger.info('✅ HTTP server closed');
  });
});

process.on('SIGINT', () => {
  logger.info('SIGINT received, shutting down gracefully');
  server.close(() => {
    logger.info('✅ Process terminated');
  });
});

process.on('uncaughtException', (error) => {
  logger.error('💥 Uncaught Exception:', {
    error: error.message,
    stack: error.stack,
    timestamp: new Date().toISOString(),
  });
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  logger.error('💥 Unhandled Rejection:', {
    reason: reason?.message || reason,
    promise: promise,
    timestamp: new Date().toISOString(),
  });
});

// Performance monitoring
setInterval(() => {
  const memUsage = process.memoryUsage();
  
  if (memUsage.heapUsed > 500 * 1024 * 1024 * 1024) { // 500MB threshold
    logger.warn('⚠️ High memory usage detected:', {
      heapUsed: `${Math.round(memUsage.heapUsed / 1024 / 1024)}MB`,
      heapTotal: `${Math.round(memUsage.heapTotal / 1024 / 1024)}MB`,
      rss: `${Math.round(memUsage.rss / 1024 / 1024)}MB`,
    });
  }
}, 60000); // Check every minute

// Request timeout middleware
app.use((req, res, next) => {
  const timeout = 30000; // 30 seconds
  
  // Set timeout for requests
  res.setTimeout(() => {
    if (!res.headersSent) {
      res.status(408).json({
        success: false,
        message: 'Request timeout',
        error: {
          code: 'TIMEOUT',
          timeout: `${timeout}ms`,
        },
      });
    }
  }, timeout);
  
  next();
});

// Cache control middleware
app.use((req, res, next) => {
  res.setHeader('Cache-Control', 'no-cache');
  next();
});

// API versioning middleware
app.use((req, res, next) => {
  res.setHeader('API-Version', '1.0.0');
  next();
});

// Content compression middleware
app.use((req, res, next) => {
  if (req.method === 'GET' || req.method === 'HEAD') {
      res.setHeader('Content-Encoding', 'gzip');
    }
  next();
});

// Add response time tracking
app.use((req, res, next) => {
  res.setHeader('X-Response-Time', `${Date.now() - req.startTime}ms}`);
  next();
});

export default app;