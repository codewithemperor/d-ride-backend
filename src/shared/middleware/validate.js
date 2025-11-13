import { logger } from '../utils/logger.js';
import { ValidationError } from '../errors/index.js';

/**
 * Generic validation middleware factory
 * Validates request data against Joi schema
 * @param {Object} schema - Joi validation schema
 * @param {string} source - Source of data ('body', 'query', 'params')
 * @returns {Function} Validation middleware
 */
export const validate = (schema, source = 'body') => {
  return (req, res, next) => {
    try {
      // Get data from specified source
      const data = req[source];
      
      // Validate data against schema
      const { error, value } = schema.validate(data, {
        abortEarly: false, // Return all validation errors
        allowUnknown: false, // Disallow unknown fields
        stripUnknown: true, // Remove unknown fields
      });

      if (error) {
        // Format validation errors
        const errors = error.details.map(detail => ({
          field: detail.path?.join('.') || 'unknown',
          message: detail.message,
          value: detail.context?.value,
        }));

        logger.warn('Validation failed:', {
          url: req.originalUrl,
          method: req.method,
          source,
          errors,
          data,
        });

        // Create validation error
        const validationError = new ValidationError('Validation failed');
        validationError.details = errors;
        
        return next(validationError);
      }

      // Replace req[source] with validated and sanitized data
      req[source] = value;
      
      next();
    } catch (error) {
      logger.error('Validation middleware error:', error);
      
      const validationError = new ValidationError('Validation error');
      return next(validationError);
    }
  };
};

/**
 * Body validation middleware
 * Validates request body
 */
export const validateBody = (schema) => {
  return validate(schema, 'body');
};

/**
 * Query validation middleware
 * Validates request query parameters
 */
export const validateQuery = (schema) => {
  return validate(schema, 'query');
};

/**
 * Params validation middleware
 * Validates request parameters
 */
export const validateParams = (schema) => {
  return validate(schema, 'params');
};

/**
 * File validation middleware
 * Validates uploaded files
 */
export const validateFile = (options = {}) => {
  const {
    required = true,
    maxSize = 5 * 1024 * 1024, // 5MB
    allowedTypes = ['image/jpeg', 'image/png', 'application/pdf'],
    fieldName = 'file',
  } = options;

  return (req, res, next) => {
    try {
      const file = req.files?.[fieldName] || req.file;

      // Check if file is required
      if (required && !file) {
        const error = new ValidationError(`${fieldName} is required`);
        return next(error);
      }

      // Check file size
      if (file && file.size > maxSize) {
        const error = new ValidationError(`File size exceeds limit of ${maxSize / 1024 / 1024}MB`);
        return next(error);
      }

      // Check file type
      if (file && !allowedTypes.includes(file.mimetype)) {
        const error = new ValidationError(`Invalid file type. Allowed types: ${allowedTypes.join(', ')}`);
        return next(error);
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
export const validateFiles = (options = {}) => {
  const {
    maxFiles = 5,
    maxSize = 5 * 1024 * 1024, // 5MB per file
    totalMaxSize = 20 * 1024 * 1024, // 20MB total
    allowedTypes = ['image/jpeg', 'image/png'],
    fieldName = 'files',
  } = options;

  return (req, res, next) => {
    try {
      const files = req.files?.[fieldName] || [];

      // Check file count
      if (files.length > maxFiles) {
        const error = new ValidationError(`Maximum ${maxFiles} files allowed`);
        return next(error);
      }

      // Check total size
      const totalSize = files.reduce((sum, file) => sum + file.size, 0);
      if (totalSize > totalMaxSize) {
        const error = new ValidationError(`Total file size exceeds limit of ${totalMaxSize / 1024 / 1024}MB`);
        return next(error);
      }

      // Check each file
      for (const file of files) {
        if (file.size > maxSize) {
          const error = new ValidationError(`File size exceeds limit of ${maxSize / 1024 / 1024}MB`);
          return next(error);
        }

        if (!allowedTypes.includes(file.mimetype)) {
          const error = new ValidationError(`Invalid file type. Allowed types: ${allowedTypes.join(', ')}`);
          return next(error);
        }
      }

      next();
    } catch (error) {
      logger.error('Files validation middleware error:', error);
      const validationError = new ValidationError('Files validation error');
      return next(validationError);
    }
  };
};

/**
 * Custom validation middleware
 * Allows custom validation logic
 */
export const customValidation = (validatorFn) => {
  return (req, res, next) => {
    try {
      const result = validatorFn(req);
      
      if (result.isValid) {
        return next();
      } else {
        const error = new ValidationError(result.message || 'Validation failed');
        error.details = result.errors || [];
        return next(error);
      }
    } catch (error) {
      logger.error('Custom validation middleware error:', error);
      const validationError = new ValidationError('Custom validation error');
      return next(validationError);
    }
  };
};

/**
 * Async validation middleware
 * For async validation functions
 */
export const validateAsync = (validatorFn) => {
  return async (req, res, next) => {
    try {
      const result = await validatorFn(req);
      
      if (result.isValid) {
        return next();
      } else {
        const error = new ValidationError(result.message || 'Validation failed');
        error.details = result.errors || [];
        return next(error);
      }
    } catch (error) {
      logger.error('Async validation middleware error:', error);
      const validationError = new ValidationError('Async validation error');
      return next(validationError);
    }
  };
};

/**
 * Conditional validation middleware
 * Applies validation only if condition is met
 */
export const validateIf = (condition, schema, source = 'body') => {
  return (req, res, next) => {
    if (condition(req)) {
      return validate(schema, source)(req, res, next);
    } else {
      return next();
    }
  };
};

/**
 * Sanitization middleware
 * Sanitizes input data
 */
export const sanitize = (req, res, next) => {
  try {
    // Sanitize body
    if (req.body) {
      req.body = sanitizeObject(req.body);
    }

    // Sanitize query
    if (req.query) {
      req.query = sanitizeObject(req.query);
    }

    // Sanitize params
    if (req.params) {
      req.params = sanitizeObject(req.params);
    }

    next();
  } catch (error) {
    logger.error('Sanitization middleware error:', error);
    next();
  }
};

/**
 * Sanitize object recursively
 */
const sanitizeObject = (obj) => {
  if (typeof obj !== 'object' || obj === null) {
    return obj;
  }

  const sanitized = {};
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      const value = obj[key];
      
      // Remove potentially dangerous keys
      if (key.toLowerCase().includes('password') || 
          key.toLowerCase().includes('token') ||
          key.toLowerCase().includes('secret')) {
        continue; // Skip sensitive fields
      }

      // Recursively sanitize nested objects
      if (typeof value === 'object' && value !== null) {
        sanitized[key] = sanitizeObject(value);
      } else if (typeof value === 'string') {
        // Sanitize strings
        sanitized[key] = value.trim().replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
      } else {
        sanitized[key] = value;
      }
    }
  }

  return sanitized;
};