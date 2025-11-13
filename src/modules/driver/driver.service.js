import { prisma } from '../../config/database.js';
import { uploadProfilePicture } from '../../config/cloudinary.js';
import { calculateDistance } from '../../shared/utils/geospatial.js';
import { getStartOfDay, getEndOfDay } from '../../shared/utils/date.js';
import { logger } from '../../shared/utils/logger.js';
import { ValidationError, AppError } from '../../shared/errors/index.js';
import { DRIVER_STATUS, KYC_STATUS } from '../../shared/enums/index.js';

/**
 * Get driver profile with all details
 * @param {string} driverId - Driver ID
 * @returns {Promise<Object>} Driver profile
 */
export const getDriverProfile = async (driverId) => {
  try {
    const driver = await prisma.driver.findUnique({
      where: { id: driverId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            phone: true,
            fullName: true,
            profilePicture: true,
            locationState: true,
            isActive: true,
            createdAt: true,
          },
        },
      },
    });

    if (!driver) {
      throw AppError.notFound('Driver not found');
    }

    return driver;
  } catch (error) {
    logger.error('Get driver profile error:', error);
    throw error;
  }
};

/**
 * Update driver profile
 * @param {string} driverId - Driver ID
 * @param {Object} updateData - Update data
 * @returns {Promise<Object>} Updated driver profile
 */
export const updateDriverProfile = async (driverId, updateData) => {
  try {
    const { fullName, phoneNumber } = updateData;

    // Get current driver with user data
    const currentDriver = await prisma.driver.findUnique({
      where: { id: driverId },
      include: { user: true },
    });

    if (!currentDriver) {
      throw AppError.notFound('Driver not found');
    }

    // Check for phone uniqueness if provided
    if (phoneNumber && phoneNumber !== currentDriver.user.phone) {
      const existingPhone = await prisma.user.findUnique({
        where: { phone: phoneNumber },
      });

      if (existingPhone) {
        throw ValidationError.invalidField('phoneNumber', 'Phone number already exists');
      }
    }

    // Update user data
    const userUpdateData = {};
    if (fullName) userUpdateData.fullName = fullName;
    if (phoneNumber) userUpdateData.phone = phoneNumber;

    const updatedUser = await prisma.user.update({
      where: { id: currentDriver.userId },
      data: userUpdateData,
    });

    // Return updated profile
    return await getDriverProfile(driverId);
  } catch (error) {
    logger.error('Update driver profile error:', error);
    throw error;
  }
};

/**
 * Upload driver profile photo
 * @param {string} driverId - Driver ID
 * @param {Buffer} file - File buffer
 * @returns {Promise<Object>} Updated driver profile
 */
export const uploadProfilePhoto = async (driverId, file) => {
  try {
    const driver = await prisma.driver.findUnique({
      where: { id: driverId },
      include: { user: true },
    });

    if (!driver) {
      throw AppError.notFound('Driver not found');
    }

    // Upload to Cloudinary
    const uploadResult = await uploadProfilePicture(file, driver.userId);

    // Update user profile picture
    await prisma.user.update({
      where: { id: driver.userId },
      data: { profilePicture: uploadResult.secure_url },
    });

    logger.info(`Profile photo uploaded for driver: ${driverId}`);

    return await getDriverProfile(driverId);
  } catch (error) {
    logger.error('Upload profile photo error:', error);
    throw error;
  }
};

/**
 * Update vehicle details
 * @param {string} driverId - Driver ID
 * @param {Object} vehicleData - Vehicle data
 * @returns {Promise<Object>} Updated driver profile
 */
export const updateVehicleDetails = async (driverId, vehicleData) => {
  try {
    const { vehicleType, vehicleModel, plateNumber } = vehicleData;

    // Validate plate number format (already done in validator, but double-check)
    const plateNumberUpper = plateNumber.toUpperCase();

    // Update driver vehicle details
    const updatedDriver = await prisma.driver.update({
      where: { id: driverId },
      data: {
        vehicleType,
        vehicleModel,
        plateNumber: plateNumberUpper,
      },
    });

    logger.info(`Vehicle details updated for driver: ${driverId}`);

    return await getDriverProfile(driverId);
  } catch (error) {
    logger.error('Update vehicle details error:', error);
    throw error;
  }
};

/**
 * Get driver dashboard data
 * @param {string} driverId - Driver ID
 * @returns {Promise<Object>} Dashboard data
 */
export const getDashboard = async (driverId) => {
  try {
    const driver = await prisma.driver.findUnique({
      where: { id: driverId },
      include: { user: true },
    });

    if (!driver) {
      throw AppError.notFound('Driver not found');
    }

    // Get today's start and end
    const todayStart = getStartOfDay();
    const todayEnd = getEndOfDay();

    // Calculate today's earnings and completed deliveries
    const todayStats = await prisma.delivery.aggregate({
      where: {
        driverId,
        status: 'COMPLETED',
        completedAt: {
          gte: todayStart,
          lte: todayEnd,
        },
      },
      _sum: {
        actualFare: true,
      },
      _count: true,
    });

    const todaysEarnings = todayStats._sum.actualFare || 0;
    const completedCount = todayStats._count || 0;

    // Get active delivery if any
    const activeDelivery = await prisma.delivery.findFirst({
      where: {
        driverId,
        status: {
          in: ['ACCEPTED', 'DRIVER_EN_ROUTE_TO_PICKUP', 'ARRIVED_AT_PICKUP', 'PACKAGE_PICKED_UP', 'IN_TRANSIT', 'ARRIVED_AT_DROPOFF'],
        },
      },
      include: {
        customer: {
          select: {
            fullName: true,
            phone: true,
          },
        },
      },
    });

    // Get new delivery requests (for drivers with approved KYC)
    let newRequests = [];
    if (driver.overallKycStatus === KYC_STATUS.VERIFIED && driver.isAvailable && driver.status === DRIVER_STATUS.ONLINE) {
      // TODO: Get driver's current location from Redis
      // For now, return empty array
      newRequests = [];
    }

    return {
      driver: {
        id: driver.id,
        status: driver.status,
        isAvailable: driver.isAvailable,
        overallKycStatus: driver.overallKycStatus,
        vehicleType: driver.vehicleType,
        vehicleModel: driver.vehicleModel,
        plateNumber: driver.plateNumber,
      },
      user: {
        fullName: driver.user.fullName,
        email: driver.user.email,
        phone: driver.user.phone,
        profilePicture: driver.user.profilePicture,
      },
      metrics: {
        todaysEarnings,
        completedCount,
        totalEarnings: driver.totalEarnings,
        totalCompleted: driver.completedDeliveries,
        averageRating: driver.averageRating,
        totalRatings: driver.totalRatings,
      },
      activeDelivery,
      newRequests,
    };
  } catch (error) {
    logger.error('Get driver dashboard error:', error);
    throw error;
  }
};

/**
 * Get user's saved addresses
 * @param {string} userId - User ID
 * @returns {Promise<Array>} Array of saved addresses
 */
export const getSavedAddresses = async (userId) => {
  try {
    const addresses = await prisma.savedAddress.findMany({
      where: { userId },
      orderBy: [
        { isDefault: 'desc' },
        { createdAt: 'desc' },
      ],
    });

    return addresses;
  } catch (error) {
    logger.error('Get saved addresses error:', error);
    throw error;
  }
};

/**
 * Create saved address
 * @param {string} userId - User ID
 * @param {Object} addressData - Address data
 * @returns {Promise<Object>} Created address
 */
export const createSavedAddress = async (userId, addressData) => {
  try {
    const { isDefault, ...data } = addressData;

    // If setting as default, unset other default addresses
    if (isDefault) {
      await prisma.savedAddress.updateMany({
        where: { userId },
        data: { isDefault: false },
      });
    }

    const address = await prisma.savedAddress.create({
      data: {
        userId,
        ...data,
        isDefault: isDefault || false,
      },
    });

    return address;
  } catch (error) {
    logger.error('Create saved address error:', error);
    throw error;
  }
};

/**
 * Update saved address
 * @param {string} userId - User ID
 * @param {string} addressId - Address ID
 * @param {Object} updateData - Update data
 * @returns {Promise<Object>} Updated address
 */
export const updateSavedAddress = async (userId, addressId, updateData) => {
  try {
    // Verify address belongs to user
    const address = await prisma.savedAddress.findFirst({
      where: { id: addressId, userId },
    });

    if (!address) {
      throw AppError.notFound('Address not found');
    }

    const { isDefault, ...data } = updateData;

    // If setting as default, unset other default addresses
    if (isDefault === true) {
      await prisma.savedAddress.updateMany({
        where: { userId },
        data: { isDefault: false },
      });
    }

    const updatedAddress = await prisma.savedAddress.update({
      where: { id: addressId },
      data: {
        ...data,
        ...(isDefault !== undefined && { isDefault }),
      },
    });

    return updatedAddress;
  } catch (error) {
    logger.error('Update saved address error:', error);
    throw error;
  }
};

/**
 * Delete saved address
 * @param {string} userId - User ID
 * @param {string} addressId - Address ID
 * @returns {Promise<Object>} Success message
 */
export const deleteSavedAddress = async (userId, addressId) => {
  try {
    // Verify address belongs to user
    const address = await prisma.savedAddress.findFirst({
      where: { id: addressId, userId },
    });

    if (!address) {
      throw AppError.notFound('Address not found');
    }

    await prisma.savedAddress.delete({
      where: { id: addressId },
    });

    return { message: 'Address deleted successfully' };
  } catch (error) {
    logger.error('Delete saved address error:', error);
    throw error;
  }
};