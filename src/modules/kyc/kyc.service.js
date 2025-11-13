import { prisma } from '../../config/database.js';
import { uploadToCloudinary } from '../../config/cloudinary.js';
import { logger } from '../../shared/utils/logger.js';
import { ValidationError, NotFoundError } from '../../shared/errors/index.js';
import { FILE_CONSTANTS } from '../../config/constants.js';

/**
 * Upload KYC document
 * @param {string} driverId - Driver ID
 * @param {string} documentType - Document type (nationalId, driversLicense, vehicleReg)
 * @param {Object} file - Uploaded file object from multer
 * @returns {Promise<Object>} Updated driver record
 */
export const uploadDocument = async (driverId, documentType, file) => {
  try {
    // Validate document type
    const validTypes = ['nationalId', 'driversLicense', 'vehicleReg'];
    if (!validTypes.includes(documentType)) {
      throw ValidationError.invalidField('documentType', 'Invalid document type');
    }

    // Validate file size
    if (file.size > FILE_CONSTANTS.MAX_KYC_DOC_SIZE) {
      throw ValidationError.invalidField('file', 'File size exceeds 5MB limit');
    }

    // Validate file format
    const allowedFormats = FILE_CONSTANTS.ALLOWED_DOCUMENT_FORMATS;
    if (!allowedFormats.includes(file.mimetype)) {
      throw ValidationError.invalidField('file', 'Invalid file format. Only JPG, PNG, and PDF allowed');
    }

    // Get driver record
    const driver = await prisma.driver.findUnique({
      where: { userId: driverId },
      include: { user: true },
    });

    if (!driver) {
      throw NotFoundError.resourceNotFound('Driver');
    }

    // Upload to Cloudinary
    const folderPath = `kyc/${driverId}/${documentType}`;
    const uploadResult = await uploadToCloudinary(file.buffer, folderPath, {
      resource_type: file.mimetype === 'application/pdf' ? 'raw' : 'image',
      format: file.mimetype === 'application/pdf' ? 'pdf' : 'jpg',
    });

    // Update driver record based on document type
    const updateData = {};
    let statusField = '';

    switch (documentType) {
      case 'nationalId':
        updateData.nationalIdUrl = uploadResult.secure_url;
        updateData.nationalIdStatus = 'PENDING';
        statusField = 'nationalIdStatus';
        break;
      case 'driversLicense':
        updateData.licenseUrl = uploadResult.secure_url;
        updateData.licenseStatus = 'PENDING';
        statusField = 'licenseStatus';
        break;
      case 'vehicleReg':
        updateData.vehicleRegistrationUrl = uploadResult.secure_url;
        updateData.vehicleRegStatus = 'PENDING';
        statusField = 'vehicleRegStatus';
        break;
    }

    // Update overall KYC status if all documents are uploaded
    const updatedDriver = await prisma.driver.findUnique({
      where: { userId: driverId },
    });

    const hasAllDocuments = 
      updatedDriver.nationalIdUrl && 
      updatedDriver.licenseUrl && 
      updatedDriver.vehicleRegistrationUrl;

    if (hasAllDocuments) {
      updateData.overallKycStatus = 'PENDING';
    }

    const result = await prisma.driver.update({
      where: { userId: driverId },
      data: updateData,
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
      },
    });

    // TODO: Queue notification to admin for review
    logger.info(`KYC document uploaded: ${documentType} for driver ${driverId}`);

    return {
      success: true,
      driver: result,
      documentType,
      status: statusField ? result[statusField] : null,
    };
  } catch (error) {
    logger.error('Upload KYC document error:', error);
    throw error;
  }
};

/**
 * Get KYC status for driver
 * @param {string} driverId - Driver ID
 * @returns {Promise<Object>} KYC status details
 */
export const getKycStatus = async (driverId) => {
  try {
    const driver = await prisma.driver.findUnique({
      where: { userId: driverId },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
      },
    });

    if (!driver) {
      throw NotFoundError.resourceNotFound('Driver');
    }

    const kycStatus = {
      nationalId: {
        status: driver.nationalIdStatus,
        imageUrl: driver.nationalIdUrl,
        uploadedAt: driver.nationalIdUrl ? driver.createdAt : null,
      },
      driversLicense: {
        status: driver.licenseStatus,
        imageUrl: driver.licenseUrl,
        uploadedAt: driver.licenseUrl ? driver.createdAt : null,
      },
      vehicleReg: {
        status: driver.vehicleRegStatus,
        imageUrl: driver.vehicleRegistrationUrl,
        uploadedAt: driver.vehicleRegistrationUrl ? driver.createdAt : null,
      },
      overallStatus: driver.overallKycStatus,
      canAcceptOrders: driver.overallKycStatus === 'APPROVED',
      driver: {
        id: driver.id,
        fullName: driver.user.fullName,
        email: driver.user.email,
      },
    };

    return {
      success: true,
      kyc: kycStatus,
    };
  } catch (error) {
    logger.error('Get KYC status error:', error);
    throw error;
  }
};

/**
 * Update vehicle details
 * @param {string} driverId - Driver ID
 * @param {Object} vehicleData - Vehicle details
 * @returns {Promise<Object>} Updated driver record
 */
export const updateVehicleDetails = async (driverId, vehicleData) => {
  try {
    const { vehicleType, vehicleModel, plateNumber } = vehicleData;

    // Check if plate number is unique
    const existingDriver = await prisma.driver.findFirst({
      where: {
        plateNumber: plateNumber.toUpperCase(),
        userId: { not: driverId },
      },
    });

    if (existingDriver) {
      throw ValidationError.invalidField('plateNumber', 'Plate number already exists');
    }

    // Update driver vehicle details
    const updatedDriver = await prisma.driver.update({
      where: { userId: driverId },
      data: {
        vehicleType,
        vehicleModel,
        plateNumber: plateNumber.toUpperCase(),
      },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
      },
    });

    logger.info(`Vehicle details updated for driver ${driverId}`);

    return {
      success: true,
      driver: updatedDriver,
    };
  } catch (error) {
    logger.error('Update vehicle details error:', error);
    throw error;
  }
};

/**
 * Get document URL
 * @param {string} driverId - Driver ID
 * @param {string} documentType - Document type
 * @returns {Promise<Object>} Document URL
 */
export const getDocumentUrl = async (driverId, documentType) => {
  try {
    const driver = await prisma.driver.findUnique({
      where: { userId: driverId },
    });

    if (!driver) {
      throw NotFoundError.resourceNotFound('Driver');
    }

    let url = null;
    let status = null;

    switch (documentType) {
      case 'nationalId':
        url = driver.nationalIdUrl;
        status = driver.nationalIdStatus;
        break;
      case 'driversLicense':
        url = driver.licenseUrl;
        status = driver.licenseStatus;
        break;
      case 'vehicleReg':
        url = driver.vehicleRegistrationUrl;
        status = driver.vehicleRegStatus;
        break;
      default:
        throw ValidationError.invalidField('documentType', 'Invalid document type');
    }

    if (!url) {
      throw ValidationError.invalidField('documentType', 'Document not uploaded');
    }

    return {
      success: true,
      documentType,
      url,
      status,
    };
  } catch (error) {
    logger.error('Get document URL error:', error);
    throw error;
  }
};

/**
 * Update KYC verification status (Admin only)
 * @param {string} driverId - Driver ID
 * @param {string} documentType - Document type
 * @param {string} status - New status (PENDING, VERIFIED, REJECTED)
 * @param {string} reason - Rejection reason (if rejected)
 * @returns {Promise<Object>} Updated driver record
 */
export const updateKycStatus = async (driverId, documentType, status, reason = null) => {
  try {
    const validStatuses = ['PENDING', 'VERIFIED', 'REJECTED'];
    if (!validStatuses.includes(status)) {
      throw ValidationError.invalidField('status', 'Invalid status');
    }

    const driver = await prisma.driver.findUnique({
      where: { userId: driverId },
    });

    if (!driver) {
      throw NotFoundError.resourceNotFound('Driver');
    }

    const updateData = {};
    let statusField = '';

    switch (documentType) {
      case 'nationalId':
        updateData.nationalIdStatus = status;
        statusField = 'nationalIdStatus';
        break;
      case 'driversLicense':
        updateData.licenseStatus = status;
        statusField = 'licenseStatus';
        break;
      case 'vehicleReg':
        updateData.vehicleRegStatus = status;
        statusField = 'vehicleRegStatus';
        break;
      default:
        throw ValidationError.invalidField('documentType', 'Invalid document type');
    }

    // Check if all documents are verified
    const updatedDriver = await prisma.driver.update({
      where: { userId: driverId },
      data: updateData,
    });

    const allVerified = 
      updatedDriver.nationalIdStatus === 'VERIFIED' &&
      updatedDriver.licenseStatus === 'VERIFIED' &&
      updatedDriver.vehicleRegStatus === 'VERIFIED';

    if (allVerified) {
      updateData.overallKycStatus = 'APPROVED';
    } else if (status === 'REJECTED') {
      updateData.overallKycStatus = 'REJECTED';
    }

    const result = await prisma.driver.update({
      where: { userId: driverId },
      data: updateData,
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
      },
    });

    // TODO: Send notification to driver about status change
    logger.info(`KYC status updated: ${documentType} -> ${status} for driver ${driverId}`);

    return {
      success: true,
      driver: result,
      documentType,
      newStatus: status,
      reason,
    };
  } catch (error) {
    logger.error('Update KYC status error:', error);
    throw error;
  }
};