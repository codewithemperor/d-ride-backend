/**
 * Base custom error class for the application
 */

export class AppError extends Error {
  /**
   * Create a new AppError
   * @param {string} message - Error message
   * @param {number} statusCode - HTTP status code
   * @param {boolean} isOperational - Whether this is an expected error
   * @param {Array} errors - Additional error details
   */
  constructor(message, statusCode = 500, isOperational = true, errors = null) {
    super(message);
    
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    this.errors = errors;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    
    // Capture stack trace, excluding constructor call from it
    Error.captureStackTrace(this, this.constructor);
  }

  /**
   * Convert error to JSON for API response
   * @returns {Object} JSON representation of error
   */
  toJSON() {
    return {
      success: false,
      message: this.message,
      statusCode: this.statusCode,
      status: this.status,
      ...(this.errors && { errors: this.errors }),
      ...(process.env.NODE_ENV === 'development' && { stack: this.stack }),
    };
  }

  /**
   * Create a 400 Bad Request error
   * @param {string} message - Error message
   * @param {Array} errors - Additional error details
   * @returns {AppError} Bad request error
   */
  static badRequest(message = 'Bad request', errors = null) {
    return new AppError(message, 400, true, errors);
  }

  /**
   * Create a 401 Unauthorized error
   * @param {string} message - Error message
   * @returns {AppError} Unauthorized error
   */
  static unauthorized(message = 'Unauthorized') {
    return new AppError(message, 401, true);
  }

  /**
   * Create a 403 Forbidden error
   * @param {string} message - Error message
   * @returns {AppError} Forbidden error
   */
  static forbidden(message = 'Forbidden') {
    return new AppError(message, 403, true);
  }

  /**
   * Create a 404 Not Found error
   * @param {string} message - Error message
   * @returns {AppError} Not found error
   */
  static notFound(message = 'Resource not found') {
    return new AppError(message, 404, true);
  }

  /**
   * Create a 409 Conflict error
   * @param {string} message - Error message
   * @returns {AppError} Conflict error
   */
  static conflict(message = 'Conflict') {
    return new AppError(message, 409, true);
  }

  /**
   * Create a 422 Unprocessable Entity error
   * @param {string} message - Error message
   * @param {Array} errors - Additional error details
   * @returns {AppError} Unprocessable entity error
   */
  static unprocessableEntity(message = 'Unprocessable entity', errors = null) {
    return new AppError(message, 422, true, errors);
  }

  /**
   * Create a 429 Too Many Requests error
   * @param {string} message - Error message
   * @returns {AppError} Too many requests error
   */
  static tooManyRequests(message = 'Too many requests') {
    return new AppError(message, 429, true);
  }

  /**
   * Create a 500 Internal Server Error
   * @param {string} message - Error message
   * @returns {AppError} Internal server error
   */
  static internal(message = 'Internal server error') {
    return new AppError(message, 500, false);
  }

  /**
   * Create a 503 Service Unavailable error
   * @param {string} message - Error message
   * @returns {AppError} Service unavailable error
   */
  static serviceUnavailable(message = 'Service unavailable') {
    return new AppError(message, 503, false);
  }
}