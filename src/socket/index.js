import { Server } from 'socket.io';
import { authenticateSocket } from './middleware/socket-auth.js';
import { registerDriverHandlers } from './handlers/driver.handler.js';
import { registerUserHandlers } from './handlers/user.handler.js';
import { registerAdminHandlers } from './handlers/admin.handler.js';
import { logger } from '../shared/utils/logger.js';
import { config } from '../config/index.js';

let io;

/**
 * Initialize Socket.IO server
 * @param {Object} httpServer - HTTP server instance
 * @returns {Object} Socket.IO server instance
 */
export const initializeSocket = httpServer => {
  try {
    // Create Socket.IO server
    io = new Server(httpServer, {
      cors: {
        origin: config.frontendUrl,
        methods: ['GET', 'POST'],
        credentials: true,
      },
      transports: ['websocket', 'polling'],
      pingTimeout: 60000,
      pingInterval: 25000,
    });

    // Apply authentication middleware
    io.use(authenticateSocket);

    // Handle connection
    io.on('connection', socket => {
      try {
        const { userId, userRole } = socket;

        logger.info(`Socket connected: ${userId} (${userRole})`);

        // Register handlers based on user role
        switch (userRole) {
          case 'DRIVER':
            registerDriverHandlers(io, socket);
            break;
          case 'USER':
            registerUserHandlers(io, socket);
            break;
          case 'ADMIN':
            registerAdminHandlers(io, socket);
            break;
          default:
            logger.warn(`Unknown user role: ${userRole}`);
            socket.disconnect();
        }

        // Send welcome message
        socket.emit('connected', {
          message: 'Connected to D-Ride real-time server',
          userId,
          userRole,
          timestamp: Date.now(),
        });

        // Join general rooms
        socket.join('all');
        socket.join(`${userRole.toLowerCase()}:online`);

        // Broadcast user online status
        socket.broadcast.emit('user:online', {
          userId,
          userRole,
          timestamp: Date.now(),
        });
      } catch (error) {
        logger.error('Socket connection error:', error);
        socket.disconnect();
      }
    });

    // Handle server-level events
    io.on('error', error => {
      logger.error('Socket.IO server error:', error);
    });

    logger.info('Socket.IO server initialized successfully');

    return io;
  } catch (error) {
    logger.error('Failed to initialize Socket.IO server:', error);
    throw error;
  }
};

/**
 * Get Socket.IO server instance
 * @returns {Object} Socket.IO server instance
 */
export const getSocketIO = () => {
  if (!io) {
    throw new Error('Socket.IO server not initialized');
  }
  return io;
};

/**
 * Emit event to specific user
 * @param {string} userId - User ID
 * @param {string} event - Event name
 * @param {Object} data - Event data
 */
export const emitToUser = (userId, event, data) => {
  try {
    if (!io) {
      throw new Error('Socket.IO server not initialized');
    }

    io.to(`user:${userId}`).emit(event, {
      ...data,
      timestamp: Date.now(),
    });
  } catch (error) {
    logger.error('Emit to user error:', error);
  }
};

/**
 * Emit event to specific driver
 * @param {string} driverId - Driver ID
 * @param {string} event - Event name
 * @param {Object} data - Event data
 */
export const emitToDriver = (driverId, event, data) => {
  try {
    if (!io) {
      throw new Error('Socket.IO server not initialized');
    }

    io.to(`driver:${driverId}`).emit(event, {
      ...data,
      timestamp: Date.now(),
    });
  } catch (error) {
    logger.error('Emit to driver error:', error);
  }
};

/**
 * Emit event to delivery room
 * @param {string} deliveryId - Delivery ID
 * @param {string} event - Event name
 * @param {Object} data - Event data
 */
export const emitToDelivery = (deliveryId, event, data) => {
  try {
    if (!io) {
      throw new Error('Socket.IO server not initialized');
    }

    io.to(`delivery:${deliveryId}`).emit(event, {
      ...data,
      timestamp: Date.now(),
    });
  } catch (error) {
    logger.error('Emit to delivery error:', error);
  }
};

/**
 * Broadcast event to all online drivers
 * @param {string} event - Event name
 * @param {Object} data - Event data
 */
export const broadcastToDrivers = (event, data) => {
  try {
    if (!io) {
      throw new Error('Socket.IO server not initialized');
    }

    io.to('drivers:online').emit(event, {
      ...data,
      timestamp: Date.now(),
    });
  } catch (error) {
    logger.error('Broadcast to drivers error:', error);
  }
};

/**
 * Broadcast event to all online users
 * @param {string} event - Event name
 * @param {Object} data - Event data
 */
export const broadcastToUsers = (event, data) => {
  try {
    if (!io) {
      throw new Error('Socket.IO server not initialized');
    }

    io.to('users:online').emit(event, {
      ...data,
      timestamp: Date.now(),
    });
  } catch (error) {
    logger.error('Broadcast to users error:', error);
  }
};

/**
 * Broadcast system-wide event
 * @param {string} event - Event name
 * @param {Object} data - Event data
 */
export const broadcastSystem = (event, data) => {
  try {
    if (!io) {
      throw new Error('Socket.IO server not initialized');
    }

    io.emit(event, {
      ...data,
      timestamp: Date.now(),
    });
  } catch (error) {
    logger.error('Broadcast system error:', error);
  }
};

export { io };
