import { setWithExpiry, getJSON, deleteKey } from '../../config/redis.js';
import { logger } from '../../shared/utils/logger.js';

/**
 * Save driver location to Redis cache
 * @param {string} driverId - Driver ID
 * @param {Object} locationData - Location data
 * @returns {Promise<boolean>} Success status
 */
export const saveDriverLocation = async (driverId, locationData) => {
  try {
    const { lat, lng, accuracy, speed, heading } = locationData;
    
    const locationObject = {
      lat: parseFloat(lat),
      lng: parseFloat(lng),
      accuracy: accuracy ? parseFloat(accuracy) : null,
      speed: speed ? parseFloat(speed) : null,
      heading: heading ? parseFloat(heading) : null,
      timestamp: Date.now(),
    };

    const key = `driver:location:${driverId}`;
    const success = await setWithExpiry(key, locationObject, 300); // 5 minutes TTL

    if (success) {
      logger.debug(`Driver location saved: ${driverId}`);
    }

    return success;
  } catch (error) {
    logger.error('Save driver location error:', error);
    return false;
  }
};

/**
 * Get driver location from Redis cache
 * @param {string} driverId - Driver ID
 * @returns {Promise<Object|null>} Location object or null
 */
export const getDriverLocation = async (driverId) => {
  try {
    const key = `driver:location:${driverId}`;
    const location = await getJSON(key);

    if (location) {
      logger.debug(`Driver location retrieved: ${driverId}`);
    }

    return location;
  } catch (error) {
    logger.error('Get driver location error:', error);
    return null;
  }
};

/**
 * Delete driver location from Redis cache
 * @param {string} driverId - Driver ID
 * @returns {Promise<boolean>} Success status
 */
export const deleteDriverLocation = async (driverId) => {
  try {
    const key = `driver:location:${driverId}`;
    const success = await deleteKey(key);

    if (success) {
      logger.debug(`Driver location deleted: ${driverId}`);
    }

    return success;
  } catch (error) {
    logger.error('Delete driver location error:', error);
    return false;
  }
};

/**
 * Get all active driver locations from Redis
 * @returns {Promise<Object>} Map of driverId -> location
 */
export const getAllActiveDriverLocations = async () => {
  try {
    // Note: This is a simplified implementation
    // In production, you might want to use Redis SCAN or KEYS with pattern matching
    // For now, we'll return an empty object
    logger.debug('Getting all active driver locations');
    return {};
  } catch (error) {
    logger.error('Get all active driver locations error:', error);
    return {};
  }
};

/**
 * Get drivers within a specific radius from a location
 * @param {Object} centerCoords - Center coordinates {lat, lng}
 * @param {number} radiusKm - Search radius in kilometers
 * @returns {Promise<Array>} Array of drivers with locations
 */
export const getDriversWithinRadius = async (centerCoords, radiusKm) => {
  try {
    // Get all driver locations
    const allLocations = await getAllActiveDriverLocations();
    
    // TODO: Filter by radius using geospatial calculation
    // For now, return empty array
    logger.debug(`Getting drivers within ${radiusKm}km radius`);
    return [];
  } catch (error) {
    logger.error('Get drivers within radius error:', error);
    return [];
  }
};

/**
 * Clean up old driver locations
 * @param {number} olderThanMs - Remove locations older than this many milliseconds
 * @returns {Promise<number>} Number of locations cleaned up
 */
export const cleanupOldLocations = async (olderThanMs = 3600000) => {
  try {
    // TODO: Implement cleanup logic
    // This would typically involve scanning keys and checking timestamps
    logger.debug(`Cleaning up locations older than ${olderThanMs}ms`);
    return 0;
  } catch (error) {
    logger.error('Cleanup old locations error:', error);
    return 0;
  }
};