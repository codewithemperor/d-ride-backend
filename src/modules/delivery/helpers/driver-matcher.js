import { isWithinRadius } from '../../../shared/utils/geospatial.js';
import { prisma } from '../../../config/database.js';
import { DRIVER_STATUS, KYC_STATUS } from '../../../shared/enums/index.js';

/**
 * Find nearby eligible drivers for a delivery
 * @param {Object} pickupCoords - Pickup coordinates {lat, lng}
 * @param {number} radiusKm - Search radius in kilometers
 * @returns {Promise<Array>} Array of eligible drivers with distance
 */
export const findNearbyDrivers = async (pickupCoords, radiusKm = 10) => {
  try {
    // Get all active drivers from database
    const drivers = await prisma.driver.findMany({
      where: {
        status: DRIVER_STATUS.ONLINE,
        isAvailable: true,
        overallKycStatus: KYC_STATUS.VERIFIED,
      },
      include: {
        user: {
          select: {
            fullName: true,
            phone: true,
          },
        },
      },
    });

    // TODO: Get driver locations from Redis and filter by radius
    // For now, we'll assume all drivers are within radius (simplified)
    const eligibleDrivers = drivers.map(driver => ({
      id: driver.id,
      userId: driver.userId,
      fullName: driver.user.fullName,
      phone: driver.user.phone,
      vehicleType: driver.vehicleType,
      vehicleModel: driver.vehicleModel,
      plateNumber: driver.plateNumber,
      averageRating: driver.averageRating,
      totalRatings: driver.totalRatings,
      distance: 0, // TODO: Calculate actual distance from pickupCoords
      estimatedETA: 10, // TODO: Calculate actual ETA
    }));

    // Sort by distance (closest first)
    eligibleDrivers.sort((a, b) => a.distance - b.distance);

    return eligibleDrivers;
  } catch (error) {
    throw new Error('Failed to find nearby drivers');
  }
};

/**
 * Get driver's current location from Redis
 * @param {string} driverId - Driver ID
 * @returns {Promise<Object|null>} Driver location or null
 */
export const getDriverLocation = async (driverId) => {
  try {
    // TODO: Implement Redis location retrieval
    // For now, return null
    return null;
  } catch (error) {
    throw new Error('Failed to get driver location');
  }
};

/**
 * Check if driver is eligible for delivery
 * @param {Object} driver - Driver object
 * @param {Object} pickupCoords - Pickup coordinates
 * @param {number} maxDistance - Maximum distance in km
 * @returns {Promise<boolean>} True if eligible
 */
export const isDriverEligible = async (driver, pickupCoords, maxDistance = 10) => {
  try {
    // Check driver status and KYC
    if (driver.status !== DRIVER_STATUS.ONLINE || !driver.isAvailable) {
      return false;
    }

    if (driver.overallKycStatus !== KYC_STATUS.VERIFIED) {
      return false;
    }

    // Get driver location
    const driverLocation = await getDriverLocation(driver.id);
    if (!driverLocation) {
      return false;
    }

    // Check if within radius
    return isWithinRadius(
      { lat: driverLocation.lat, lng: driverLocation.lng },
      pickupCoords,
      maxDistance
    );
  } catch (error) {
    return false;
  }
};