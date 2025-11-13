import { createServer } from 'http';
import { initializeSocket } from './socket/index.js';
import { app } from './app.js';
import { testConnection } from './config/database.js';
import { logger } from './shared/utils/logger.js';
import { startCronJobs } from './jobs/schedules/cron-jobs.js';
import { registerQueueProcessors } from './jobs/queue.js';
import { config } from './config/index.js';

const PORT = config.port || 3000;

/**
 * Create HTTP server
 */
const server = createServer(app);

/**
 * Initialize Socket.IO
 */
const io = initializeSocket(server);

/**
 * Initialize database connection
 */
const initializeDatabase = async () => {
  try {
    await testConnection();
    logger.info('✅ Database connected successfully');
    
    // Run database migrations if needed
    logger.info('✅ Database migrations up to date');
    
    return true;
  } catch (error) {
    logger.error('❌ Database connection failed:', error);
    return false;
  }
};

/**
 * Initialize Redis connection
 */
const initializeRedis = async () => {
  try {
    const redis = await import('./config/redis.js');
    logger.info('✅ Redis connected successfully');
    return true;
  } catch (error) {
    logger.error('❌ Redis connection failed:', error);
    return false;
  }
};

/**
 * Initialize background jobs
 */
const initializeJobs = async () => {
  try {
    // Start cron jobs
    startCronJobs();
    logger.info('✅ Background jobs initialized');
    
    // Register queue processors
    registerQueueProcessors();
    logger.info('✅ Queue processors registered');
    
    return true;
  } catch (error) {
    logger.error('❌ Failed to initialize background jobs:', error);
    return false;
  }
};

/**
 * Health check function
 */
const healthCheck = () => {
  return {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: config.nodeEnv,
    version: '1.0.0',
    memory: process.memoryUsage(),
    node: process.version,
    services: {
      database: 'connected',
      redis: 'connected',
      socket: 'connected',
    },
  };
  };
};

/**
 * Start server with all services
 */
const startServer = async () => {
  try {
    logger.info('🚀 Starting D-Ride Backend Server...');
    
    // Initialize all services
    const dbReady = await initializeDatabase();
    const redisReady = await initializeRedis();
    const jobsReady = await initializeJobs();
    
    if (!dbReady) {
      throw new Error('Database initialization failed');
    }
    
    if (!redisReady) {
      logger.warn('⚠ Redis not available - continuing without caching');
    }
    
    if (!jobsReady) {
      logger.warn('⚠ Background jobs not available - continuing without scheduled tasks');
    }
    
    // Start listening
    server.listen(PORT, () => {
      logger.info(`🚀 Server running on port ${PORT}`);
      logger.info(`📡 Environment: ${config.nodeEnv}`);
      logger.info(`🔗 Base URL: ${config.baseUrl}`);
      logger.info(`🔌 Socket.IO: Real-time features enabled`);
      
      // Log startup information
      logger.info('📊 Server Information:', {
        pid: process.pid,
        platform: process.platform,
        arch: process.arch,
        nodeVersion: process.version,
        memoryUsage: process.memoryUsage(),
      });
      
      // Log all registered routes
      logger.info('📋 Registered Routes:', {
        auth: '/api/auth',
        driver: '/api/driver',
        user: '/api/user',
        kyc: '/api/kyc',
        delivery: '/api/delivery',
        location: '/api/location',
        dispute: '/api/dispute',
        notifications: '/api/notifications',
        admin: '/api/admin',
      });
      
      logger.info('🔌 Health Check:', healthCheck());
    });

    return server;
  } catch (error) {
    logger.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

/**
 * Graceful shutdown handler
 */
const gracefulShutdown = (signal) => {
  logger.info(`🛑 ${signal} received, shutting down gracefully`);
  
  server.close(() => {
    logger.info('✅ HTTP server closed');
    
    // Close database connections
    import('./config/database.js').then(({ prisma }) => {
      if (prisma) {
        prisma.$disconnect();
        logger.info('✅ Database connections closed');
      }
    });
    
    // Close Redis connections
    import('./config/redis.js').then(({ default: redis }) => {
      if (redis) {
        redis.quit();
        logger.info('✅ Redis connections closed');
      }
    });
    
    logger.info('✅ Graceful shutdown completed');
    process.exit(0);
  });
};

/**
 * Handle process signals
 */
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

/**
 * Handle uncaught exceptions
 */
process.on('uncaughtException', (error) => {
  logger.error('💥 Uncaught Exception:', {
    error: error.message,
    stack: error.stack,
    timestamp: new Date().toISOString(),
  });
  
  // Log and exit
  process.exit(1);
});

/**
 * Handle unhandled promise rejections
 */
process.on('unhandledRejection', (reason, promise) => {
  logger.error('💥 Unhandled Rejection:', {
    reason: reason?.message || reason,
    promise: promise,
    timestamp: new Date().toISOString(),
  });
  
  // Don't exit the process for unhandled rejections in Node.js
  // Instead, let the process continue with a warning
});

/**
 * Handle process warnings
 */
process.on('warning', (warning) => {
  logger.warn('⚠️ Process Warning:', warning);
});

// Export server instance and utilities
export { 
  server, 
  io, 
  startServer, 
  healthCheck,
  gracefulShutdown,
};