import { createServer } from 'http';
import { initializeSocket } from './socket/index.js';
import { app } from './app.js';
import { testConnection } from './config/database.js';
import { logger } from './shared/utils/logger.js';
import { startCronJobs } from './jobs/schedules/cron-jobs.js';
import { config } from './config/index.js';

const PORT = config.port || 3000;

// Create HTTP server
const server = createServer(app);

// Initialize Socket.IO
const io = initializeSocket(server);

// Test database connection
testConnection()
  .then(() => {
    logger.info('✅ Database connected successfully');
  })
  .catch(error => {
    logger.error('❌ Database connection failed:', error);
    process.exit(1);
  });

// Start cron jobs
startCronJobs();

// Start server
server.listen(PORT, () => {
  logger.info(`🚀 Server running on port ${PORT}`);
  logger.info(`📡 Environment: ${config.nodeEnv}`);
  logger.info(`🔗 Base URL: ${config.baseUrl}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  server.close(() => {
    logger.info('Process terminated');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  logger.info('SIGINT received, shutting down gracefully');
  server.close(() => {
    logger.info('Process terminated');
    process.exit(0);
  });
});

// Handle unhandled rejections
process.on('unhandledRejection', err => {
  logger.error('Unhandled Rejection:', err);
  process.exit(1);
});

process.on('uncaughtException', err => {
  logger.error('Uncaught Exception:', err);
  process.exit(1);
});

export { server, io };
