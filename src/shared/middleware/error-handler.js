import { logger } from '../utils/logger.js';
import { errorResponse } from '../utils/response.js';

/**
 * Global error handling middleware
 * Handles all errors that occur in the application
 */
export const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  let statusCode = 500;
  let message = 'Internal server error';

  // Log the error
  logger.error('Error occurred:', {
    error: err.message,
    stack: err.stack,
    url: req.originalUrl,
    method: req.method,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    userId: req.user?.id,
    timestamp: new Date().toISOString(),
  });

  // Handle specific error types
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation failed';
  } else if (err.name === 'UnauthorizedError') {
    statusCode = 401;
    message = 'Unauthorized';
  } else if (err.name === 'ForbiddenError') {
    statusCode = 403;
    message = 'Forbidden';
  } else if (err.name === 'NotFoundError') {
    statusCode = 404;
    message = 'Resource not found';
  } else if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid or expired token';
  } else if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Token expired';
  } else if (err.name === 'PrismaClientKnownRequestError') {
    // Handle Prisma errors
    switch (err.code) {
      case 'P2002':
        statusCode = 400;
        message = 'Record already exists';
        break;
      case 'P2025':
        statusCode = 404;
        message = 'Record not found';
        break;
      case 'P2003':
        statusCode = 400;
        message = 'Foreign key constraint violation';
        break;
      case 'P2014':
        statusCode = 400;
        message = 'Null constraint violation';
        break;
      case 'P2021':
        statusCode = 400;
        message = 'Unique constraint violation';
        break;
      default:
        statusCode = 500;
        message = 'Database error';
    }
  } else if (err.name === 'MulterError') {
    // Handle Multer (file upload) errors
    switch (err.code) {
      case 'LIMIT_FILE_SIZE':
        statusCode = 413;
        message = 'File too large';
        break;
      case 'LIMIT_FILE_COUNT':
        statusCode = 400;
        message = 'Too many files';
        break;
      case 'LIMIT_UNEXPECTED_FILE':
        statusCode = 400;
        message = 'Unexpected file field';
        break;
      case 'LIMIT_PART_COUNT':
        statusCode = 400;
        message = 'Too many parts';
        break;
      case 'LIMIT_FIELD_KEY':
        statusCode = 400;
        message = 'Field name too long';
        break;
      case 'LIMIT_FIELD_VALUE':
        statusCode = 400;
        message = 'Field value too long';
        break;
      case 'LIMIT_FIELD_COUNT':
        statusCode = 400;
        message = 'Too many fields';
        break;
      case 'LIMIT_UNEXPECTED_FILE':
        statusCode = 400;
        message = 'Unexpected file';
        break;
      default:
        statusCode = 400;
        message = 'File upload error';
    }
  } else if (err.name === 'JoiValidationError' || err.isJoi) {
    // Handle Joi validation errors
    statusCode = 400;
    message = 'Validation failed';
    error.details = err.details?.map(detail => ({
      field: detail.path?.join('.') || 'unknown',
      message: detail.message,
    }));
  } else if (err.statusCode) {
    // Custom error with status code
    statusCode = err.statusCode;
    message = err.message || 'Request failed';
  }

  // Prepare error response
  const errorResponse = {
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && {
      error: err.message,
      stack: err.stack,
      details: error.details || null,
    }),
  };

  // Add request ID if available
  if (req.id) {
    errorResponse.requestId = req.id;
  }

  // Send error response
  res.status(statusCode).json(errorResponse);

  // Don't call next() - this is the final error handler
};