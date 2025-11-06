import { v2 as cloudinary } from 'cloudinary';
import { logger } from '../shared/utils/logger.js';

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

// Upload helper functions
export const uploadImage = async (fileBuffer, options = {}) => {
  try {
    const defaultOptions = {
      resource_type: 'image',
      folder: 'd-ride',
      transformation: [
        { quality: 'auto:good' },
        { fetch_format: 'auto' },
      ],
    };

    const uploadOptions = { ...defaultOptions, ...options };

    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        uploadOptions,
        (error, result) => {
          if (error) {
            logger.error('Cloudinary upload error:', error);
            reject(error);
          } else {
            resolve(result);
          }
        }
      );

      uploadStream.end(fileBuffer);
    });
  } catch (error) {
    logger.error('Cloudinary uploadImage error:', error);
    throw error;
  }
};

export const uploadKycDocument = async (fileBuffer, driverId, documentType) => {
  const options = {
    folder: `d-ride/kyc/${driverId}`,
    public_id: `${documentType}_${Date.now()}`,
    transformation: [
      { quality: 'auto:good' },
      { fetch_format: 'auto' },
      { width: 1200, height: 800, crop: 'limit' },
    ],
  };

  return await uploadImage(fileBuffer, options);
};

export const uploadProfilePicture = async (fileBuffer, userId) => {
  const options = {
    folder: `d-ride/profile/${userId}`,
    public_id: `profile_${Date.now()}`,
    transformation: [
      { quality: 'auto:good' },
      { fetch_format: 'auto' },
      { width: 400, height: 400, crop: 'thumb', gravity: 'face' },
    ],
  };

  return await uploadImage(fileBuffer, options);
};

export const uploadPackageImage = async (fileBuffer, orderId) => {
  const options = {
    folder: `d-ride/goods/${orderId}`,
    public_id: `package_${Date.now()}`,
    transformation: [
      { quality: 'auto:good' },
      { fetch_format: 'auto' },
      { width: 800, height: 600, crop: 'limit' },
    ],
  };

  return await uploadImage(fileBuffer, options);
};

export const deleteFile = async (publicId) => {
  try {
    const result = await cloudinary.uploader.destroy(publicId);
    logger.info(`Cloudinary file deleted: ${publicId}`);
    return result;
  } catch (error) {
    logger.error('Cloudinary deleteFile error:', error);
    throw error;
  }
};

export const getSecureUrl = (publicId) => {
  return cloudinary.url(publicId, {
    secure: true,
    transformation: [
      { quality: 'auto:good' },
      { fetch_format: 'auto' },
    ],
  });
};

export { cloudinary };