import { updateLocation } from '../../modules/location/location.service.js';
import { updateDeliveryStatus } from '../../modules/delivery/delivery.service.js';
import { logger } from '../../shared/utils/logger.js';
import { ValidationError } from '../../shared/errors/index.js';

/**
 * Register driver socket event handlers
 * @param {Object} io - Socket.IO server instance
 * @param {Object} socket - Socket instance
 */
export const registerDriverHandlers = (io, socket) => {
  const driverId = socket.userId;

  logger.info(`Driver socket connected: ${driverId}`);

  // Join driver-specific room
  socket.join(`driver:${driverId}`);

  /**
   * Handle location updates from driver
   */
  socket.on('location:update', async (locationData, callback) => {
    try {
      // Validate location data
      const { lat, lng, accuracy, speed, heading } = locationData;

      if (typeof lat !== 'number' || lat < -90 || lat > 90) {
        throw ValidationError.invalidField('lat', 'Latitude must be between -90 and 90');
      }

      if (typeof lng !== 'number' || lng < -180 || lng > 180) {
        throw ValidationError.invalidField('lng', 'Longitude must be between -180 and 180');
      }

      // Update location
      const result = await updateLocation(driverId, locationData);

      // Get driver's active delivery if any
      // TODO: Query database for active delivery
      const activeDelivery = null; // Placeholder

      // If driver has active delivery, broadcast location to customer
      if (activeDelivery) {
        const customerRoom = `delivery:${activeDelivery.id}`;
        io.to(customerRoom).emit('driver:location:update', {
          deliveryId: activeDelivery.id,
          location: {
            lat,
            lng,
            accuracy,
            speed,
            heading,
            timestamp: Date.now(),
          },
        });
      }

      // Acknowledge receipt
      if (callback) {
        callback({ success: true, message: 'Location updated' });
      }
    } catch (error) {
      logger.error('Driver location update error:', error);
      
      if (callback) {
        callback({ success: false, message: error.message });
      }
      
      socket.emit('error', { message: error.message });
    }
  });

  /**
   * Handle delivery status updates from driver
   */
  socket.on('delivery:status:update', async (data, callback) => {
    try {
      const { deliveryId, newStatus, notes } = data;

      // Validate required fields
      if (!deliveryId || !newStatus) {
        throw ValidationError.invalidField('data', 'Delivery ID and new status are required');
      }

      // Update delivery status
      const updatedDelivery = await updateDeliveryStatus(
        deliveryId,
        newStatus,
        driverId,
        notes
      );

      // Broadcast status update to customer
      const customerRoom = `delivery:${deliveryId}`;
      io.to(customerRoom).emit('delivery:status:updated', {
        deliveryId,
        status: newStatus,
        updatedBy: driverId,
        notes,
        timestamp: Date.now(),
      });

      // Acknowledge receipt
      if (callback) {
        callback({ 
          success: true, 
          message: 'Status updated',
          delivery: updatedDelivery 
        });
      }
    } catch (error) {
      logger.error('Driver status update error:', error);
      
      if (callback) {
        callback({ success: false, message: error.message });
      }
      
      socket.emit('error', { message: error.message });
    }
  });

  /**
   * Handle driver going online
   */
  socket.on('driver:online', async (callback) => {
    try {
      // TODO: Update driver status in database
      logger.info(`Driver ${driverId} went online`);

      // Join online drivers room
      socket.join('drivers:online');

      if (callback) {
        callback({ success: true, message: 'Driver is now online' });
      }
    } catch (error) {
      logger.error('Driver online error:', error);
      
      if (callback) {
        callback({ success: false, message: error.message });
      }
    }
  });

  /**
   * Handle driver going offline
   */
  socket.on('driver:offline', async (callback) => {
    try {
      // TODO: Update driver status in database
      logger.info(`Driver ${driverId} went offline`);

      // Leave online drivers room
      socket.leave('drivers:online');

      if (callback) {
        callback({ success: true, message: 'Driver is now offline' });
      }
    } catch (error) {
      logger.error('Driver offline error:', error);
      
      if (callback) {
        callback({ success: false, message: error.message });
      }
    }
  });

  /**
   * Handle driver availability toggle
   */
  socket.on('driver:availability:toggle', async (data, callback) => {
    try {
      const { isAvailable } = data;

      if (typeof isAvailable !== 'boolean') {
        throw ValidationError.invalidField('isAvailable', 'Availability must be boolean');
      }

      // TODO: Update driver availability in database
      logger.info(`Driver ${driverId} availability changed to: ${isAvailable}`);

      // Join/leave available drivers room
      if (isAvailable) {
        socket.join('drivers:available');
      } else {
        socket.leave('drivers:available');
      }

      if (callback) {
        callback({ 
          success: true, 
          message: `Driver is now ${isAvailable ? 'available' : 'unavailable'}` 
        });
      }
    } catch (error) {
      logger.error('Driver availability toggle error:', error);
      
      if (callback) {
        callback({ success: false, message: error.message });
      }
    }
  });

  /**
   * Handle driver disconnect
   */
  socket.on('disconnect', () => {
    try {
      logger.info(`Driver socket disconnected: ${driverId}`);

      // Leave all rooms
      socket.leaveAll();

      // TODO: Update driver status to OFFLINE in database
      // TODO: Remove location from Redis cache
    } catch (error) {
      logger.error('Driver disconnect error:', error);
    }
  });

  /**
   * Handle custom driver events
   */
  socket.on('driver:ping', (callback) => {
    if (callback) {
      callback({ success: true, message: 'pong', timestamp: Date.now() });
    }
  });

  socket.on('driver:stats:request', async (callback) => {
    try {
      // TODO: Get driver statistics from database
      const stats = {
        todayEarnings: 0,
        completedDeliveries: 0,
        onlineTime: 0,
        averageRating: 0,
      };

      if (callback) {
        callback({ success: true, stats });
      }
    } catch (error) {
      logger.error('Driver stats request error:', error);
      
      if (callback) {
        callback({ success: false, message: error.message });
      }
    }
  });
};