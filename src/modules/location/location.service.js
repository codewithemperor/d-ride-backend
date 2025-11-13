import { prisma } from '../../config/database.js';
import { saveDriverLocation, getDriverLocation, deleteDriverLocation } from './location.cache.js';
import { logger } from '../../shared/utils/logger.js';
import { ValidationError, AppError } from '../../shared/errors/index.js';
import { DRIVER_STATUS } from '../../shared/enums/index.js';

/**
 * Update driver location
 * @param {string} driverId - Driver ID
 * @param {Object} locationData - Location data
 * @returns {Promise<Object>} Success status
 */
export const updateLocation = async (driverId, locationData) => {
  try {
    const { lat, lng, accuracy, speed, heading } = locationData;

    // Validate coordinates
    if (typeof lat !== 'number' || lat < -90 || lat > 90) {
      throw ValidationError.invalidField('lat', 'Latitude must be between -90 and 90');
    }

    if (typeof lng !== 'number' || lng < -180 || lng > 180) {
      throw ValidationError.invalidField('lng', 'Longitude must be between -180 and 180');
    }

    // Save to Redis cache
    const cacheSuccess = await saveDriverLocation(driverId, locationData);

    if (!cacheSuccess) {
      throw AppError.internal('Failed to save location to cache');
    }

    // Update driver lastLocationUpdate timestamp in database
    await prisma.driver.update({
      where: { id: driverId },
      data: { lastLocationUpdate: new Date() },
    });

    // Get driver details to check if this is first update after login
    const driver = await prisma.driver.findUnique({
      where: { id: driverId },
      include: { user: true },
    });

    if (!driver) {
      throw AppError.notFound('Driver not found');
    }

    // If first update after login, set driver as available
    if (driver.status === DRIVER_STATUS.ONLINE && !driver.isAvailable) {
      await prisma.driver.update({
        where: { id: driverId },
        data: { isAvailable: true },
      });

      logger.info(`Driver ${driverId} is now available for orders`);
    }

    // TODO: Queue location for archival (add to Bull queue)

    // Get driver's active delivery if any
    const activeDelivery = await prisma.delivery.findFirst({
      where: {
        driverId,
        status: {
          in: ['ACCEPTED', 'DRIVER_EN_ROUTE_TO_PICKUP', 'ARRIVED_AT_PICKUP', 'PACKAGE_PICKED_UP', 'IN_TRANSIT', 'ARRIVED_AT_DROPOFF'],
        },
      },
    });

    // TODO: If active delivery, broadcast location to customer via Socket.IO

    logger.info(`Location updated for driver ${driverId}: ${lat}, ${lng}`);

    return {
      success: true,
      message: 'Location updated successfully',
      location: {
        lat,
        lng,
        accuracy,
        speed,
        heading,
        timestamp: Date.now(),
      },
    };
  } catch (error) {
    logger.error('Update location error:', error);
    throw error;
  }
};

/**
 * Get driver location history from database
 * @param {string} driverId - Driver ID
 * @param {Date} startDate - Start date for history
 * @param {Date} endDate - End date for history
 * @returns {Promise<Array>} Array of location records
 */
export const getLocationHistory = async (driverId, startDate, endDate) => {
  try {
    // Validate driver exists
    const driver = await prisma.driver.findUnique({
      where: { id: driverId },
    });

    if (!driver) {
      throw AppError.notFound('Driver not found');
    }

    // Query location history
    const locations = await prisma.driverLocation.findMany({
      where: {
        driverId,
        timestamp: {
          gte: startDate,
          lte: endDate,
        },
      },
      orderBy: { timestamp: 'desc' },
    });

    logger.info(`Location history retrieved for driver ${driverId}: ${locations.length} records`);

    return locations;
  } catch (error) {
    logger.error('Get location history error:', error);
    throw error;
  }
};

/**
 * Get current driver location (from cache)
 * @param {string} driverId - Driver ID
 * @returns {Promise<Object|null>} Current location or null
 */
export const getCurrentLocation = async (driverId) => {
  try {
    const location = await getDriverLocation(driverId);
    return location;
  } catch (error) {
    logger.error('Get current location error:', error);
    return null;
  }
};

/**
 * Clear driver location (when going offline)
 * @param {string} driverId - Driver ID
 * @returns {Promise<boolean>} Success status
 */
export const clearLocation = async (driverId) => {
  try {
    const success = await deleteDriverLocation(driverId);
    
    if (success) {
      logger.info(`Location cleared for driver ${driverId}`);
    }

    return success;
  } catch (error) {
    logger.error('Clear location error:', error);
    return false;
  }
};

/**
 * Batch update multiple driver locations
 * @param {Array} locationUpdates - Array of {driverId, locationData}
 * @returns {Promise<Object>} Update results
 */
export const batchUpdateLocations = async (locationUpdates) => {
  try {
    const results = {
      success: 0,
      failed: 0,
      errors: [],
    };

    for (const update of locationUpdates) {
      try {
        await updateLocation(update.driverId, update.locationData);
        results.success++;
      } catch (error) {
        results.failed++;
        results.errors.push({
          driverId: update.driverId,
          error: error.message,
        });
      }
    }

    logger.info(`Batch location update: ${results.success} success, ${results.failed} failed`);

    return results;
  } catch (error) {
    logger.error('Batch update locations error:', error);
    throw error;
  }
};