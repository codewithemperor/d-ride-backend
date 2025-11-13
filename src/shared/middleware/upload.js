import multer from 'multer';
import path from 'path';
import { logger } from '../utils/logger.js';
import { ValidationError } from '../errors/index.js';
import { FILE_CONSTANTS } from '../../config/constants.js';

/**
 * Create multer configuration with memory storage
 * @param {Object} options - Upload options
 * @returns {Object} Multer configuration
 */
const createMulterConfig = (options = {}) => {
  const {
    maxFileSize = FILE_CONSTANTS.MAX_KYC_DOC_SIZE, // Default 5MB
    allowedTypes = FILE_CONSTANTS.ALLOWED_DOCUMENT_FORMATS, // Default to document formats
    fieldName = 'file',
    maxFiles = 1,
  } = options;

  return multer({
    storage: multer.memoryStorage(),
    limits: {
      fileSize: maxFileSize,
      files: maxFiles,
    },
    fileFilter: (req, file, cb) => {
      try {
        // Check file type
        if (!allowedTypes.includes(file.mimetype)) {
          const error = new ValidationError(
            `Invalid file type. Allowed types: ${allowedTypes.join(', ')}`
          );
          return cb(error, false);
        }

        // Check file extension
        const ext = path.extname(file.originalname).toLowerCase();
        const allowedExtensions = allowedTypes.map(type => {
          switch (type) {
            case 'image/jpeg':
              return ['.jpg', '.jpeg'];
            case 'image/png':
              return ['.png'];
            case 'application/pdf':
              return ['.pdf'];
            default:
              return [];
          }
        }).flat();

        if (!allowedExtensions.includes(ext)) {
          const error = new ValidationError(
            `Invalid file extension. Allowed extensions: ${allowedExtensions.join(', ')}`
          );
          return cb(error, false);
        }

        cb(null, true);
      } catch (error) {
        logger.error('File filter error:', error);
        cb(error, false);
      }
    },
  });
};

/**
 * Profile photo upload middleware
 * For user profile pictures
 */
export const uploadProfilePhoto = createMulterConfig({
  maxFileSize: FILE_CONSTANTS.MAX_PROFILE_PIC_SIZE, // 2MB
  allowedTypes: ['image/jpeg', 'image/png'],
  fieldName: 'photo',
});

/**
 * KYC document upload middleware
 * For KYC verification documents
 */
export const uploadKycDocument = createMulterConfig({
  maxFileSize: FILE_CONSTANTS.MAX_KYC_DOC_SIZE, // 5MB
  allowedTypes: FILE_CONSTANTS.ALLOWED_DOCUMENT_FORMATS, // JPG, PNG, PDF
  fieldName: 'document',
});

/**
 * Goods image upload middleware
 * For package/goods images
 */
export const uploadGoodsImage = createMulterConfig({
  maxFileSize: FILE_CONSTANTS.MAX_GOODS_IMAGE_SIZE, // 2MB
  allowedTypes: ['image/jpeg', 'image/png'],
  fieldName: 'image',
});

/**
 * Multiple files upload middleware
 * For uploading multiple files at once
 */
export const uploadMultipleFiles = (options = {}) => {
  const {
    maxFileSize = FILE_CONSTANTS.MAX_KYC_DOC_SIZE,
    maxFiles = 5,
    allowedTypes = FILE_CONSTANTS.ALLOWED_DOCUMENT_FORMATS,
  } = options;

  return multer({
    storage: multer.memoryStorage(),
    limits: {
      fileSize: maxFileSize,
      files: maxFiles,
    },
    fileFilter: (req, file, cb) => {
      try {
        if (!allowedTypes.includes(file.mimetype)) {
          const error = new ValidationError(
            `Invalid file type. Allowed types: ${allowedTypes.join(', ')}`
          );
          return cb(error, false);
        }

        cb(null, true);
      } catch (error) {
        logger.error('Multiple files filter error:', error);
        cb(error, false);
      }
    },
  });
};

/**
 * Generic upload middleware factory
 * Creates upload middleware with custom options
 */
export const createUpload = (options) => {
  return createMulterConfig(options);
};

/**
 * Upload error handler middleware
 * Handles multer errors
 */
export const handleUploadError = (error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    let message = 'File upload error';
    let statusCode = 400;

    switch (error.code) {
      case 'LIMIT_FILE_SIZE':
        message = 'File too large';
        statusCode = 413;
        break;
      case 'LIMIT_FILE_COUNT':
        message = 'Too many files';
        break;
      case 'LIMIT_UNEXPECTED_FILE':
        message = 'Unexpected file field';
        break;
      case 'LIMIT_PART_COUNT':
        message = 'Too many parts';
        break;
      case 'LIMIT_FIELD_KEY':
        message = 'Field name too long';
        break;
      case 'LIMIT_FIELD_VALUE':
        message = 'Field value too long';
        break;
      case 'LIMIT_FIELD_COUNT':
        message = 'Too many fields';
        break;
      case 'LIMIT_UNEXPECTED_FILE':
        message = 'Unexpected file';
        break;
      default:
        message = error.message || 'File upload error';
    }

    logger.warn('File upload error:', {
      error: error.message,
      code: error.code,
      field: error.field,
      url: req.originalUrl,
      method: req.method,
      ip: req.ip,
    });

    return res.status(statusCode).json({
      success: false,
      message,
      error: {
        code: error.code,
        field: error.field,
      },
    });
  }

  next(error);
};

/**
 * File validation middleware
 * Validates uploaded files after upload
 */
export const validateUploadedFile = (options = {}) => {
  const {
    required = true,
    maxSize = FILE_CONSTANTS.MAX_KYC_DOC_SIZE,
    allowedTypes = FILE_CONSTANTS.ALLOWED_DOCUMENT_FORMATS,
    fieldName = 'file',
  } = options;

  return (req, res, next) => {
    try {
      const file = req.file;

      // Check if file is required
      if (required && !file) {
        const error = new ValidationError(`${fieldName} is required`);
        return next(error);
      }

      // Check file size
      if (file && file.size > maxSize) {
        const error = new ValidationError(
          `File size exceeds limit of ${maxSize / 1024 / 1024}MB`
        );
        return next(error);
      }

      // Check file type
      if (file && !allowedTypes.includes(file.mimetype)) {
        const error = new ValidationError(
          `Invalid file type. Allowed types: ${allowedTypes.join(', ')}`
        );
        return next(error);
      }

      // Add file info to request for later use
      if (file) {
        req.fileInfo = {
          originalName: file.originalname,
          size: file.size,
          mimetype: file.mimetype,
          buffer: file.buffer,
        };
      }

      next();
    } catch (error) {
      logger.error('File validation middleware error:', error);
      const validationError = new ValidationError('File validation error');
      return next(validationError);
    }
  };
};

/**
 * Multiple files validation middleware
 */
export const validateUploadedFiles = (options = {}) => {
  const {
    maxFiles = 5,
    maxSize = FILE_CONSTANTS.MAX_KYC_DOC_SIZE,
    totalMaxSize = 20 * 1024 * 1024, // 20MB total
    allowedTypes = FILE_CONSTANTS.ALLOWED_DOCUMENT_FORMATS,
    fieldName = 'files',
  } = options;

  return (req, res, next) => {
    try {
      const files = req.files || [];

      // Check file count
      if (files.length > maxFiles) {
        const error = new ValidationError(
          `Maximum ${maxFiles} files allowed`
        );
        return next(error);
      }

      // Check total size
      const totalSize = files.reduce((sum, file) => sum + file.size, 0);
      if (totalSize > totalMaxSize) {
        const error = New ValidationError(
          `Total file size exceeds limit of ${totalMaxSize / 1024 / 1024}MB`
        );
        return next(error);
      }

      // Check each file
      for (const file of files) {
        if (file.size > maxSize) {
          const error = new ValidationError(
            `File size exceeds limit of ${maxSize / 1024 / 1024}MB`
          );
          return next(error);
        }

        if (!allowedTypes.includes(file.mimetype)) {
          const error = new ValidationError(
            `Invalid file type. Allowed types: ${allowedTypes.join(', ')}`
          );
          return next(error);
        }
      }

      // Add files info to request
      req.filesInfo = files.map(file => ({
        originalName: file.originalname,
        size: file.size,
        mimetype: file.mimetype,
        buffer: file.buffer,
      }));

      next();
    } catch (error) {
      logger.error('Multiple files validation middleware error:', error);
      const validationError = new ValidationError('Files validation error');
      return next(validationError);
    }
  };
};

/**
 * File cleanup middleware
 * Cleans up temporary files after request
 */
export const cleanupFiles = (req, res, next) => {
  // This would be used if we were storing files temporarily
  // Since we're using memory storage, this is mainly for logging
  res.on('finish', () => {
    logger.debug('Request finished, cleaning up files');
  });

  next();
};