import { AppError } from './app-error.js';

/**
 * Validation-specific error class
 * Used for request validation failures
 */

export class ValidationError extends AppError {
  /**
   * Create a new ValidationError
   * @param {string} message - Error message
   * @param {Array} errors - Validation error details
   */
  constructor(message = 'Validation failed', errors = null) {
    super(message, 400, true, errors);
    this.name = 'ValidationError';
  }

  /**
   * Create validation error from Joi validation result
   * @param {Object} joiError - Joi validation error
   * @returns {ValidationError} Validation error instance
   */
  static fromJoi(joiError) {
    const errors = joiError.details.map(detail => ({
      field: detail.path.join('.'),
      message: detail.message,
      value: detail.value,
      type: detail.type,
    }));

    return new ValidationError(joiError.message, errors);
  }

  /**
   * Create validation error from Zod validation result
   * @param {Object} zodError - Zod validation error
   * @returns {ValidationError} Validation error instance
   */
  static fromZod(zodError) {
    const errors = zodError.errors.map(error => ({
      field: error.path.join('.'),
      message: error.message,
      expected: error.expected,
      received: error.received,
      code: error.code,
    }));

    return new ValidationError(zodError.message, errors);
  }

  /**
   * Create validation error for missing required field
   * @param {string} field - Field name
   * @returns {ValidationError} Validation error instance
   */
  static missingField(field) {
    return new ValidationError(`Field '${field}' is required`, [
      {
        field,
        message: `Field '${field}' is required`,
        code: 'required',
      },
    ]);
  }

  /**
   * Create validation error for invalid field value
   * @param {string} field - Field name
   * @param {string} message - Error message
   * @param {*} value - Invalid value
   * @returns {ValidationError} Validation error instance
   */
  static invalidField(field, message, value = null) {
    return new ValidationError(message, [
      {
        field,
        message,
        value,
        code: 'invalid',
      },
    ]);
  }

  /**
   * Create validation error for invalid email format
   * @param {string} email - Invalid email
   * @returns {ValidationError} Validation error instance
   */
  static invalidEmail(email) {
    return new ValidationError('Invalid email format', [
      {
        field: 'email',
        message: 'Please provide a valid email address',
        value: email,
        code: 'invalid_email',
      },
    ]);
  }

  /**
   * Create validation error for invalid phone format
   * @param {string} phone - Invalid phone
   * @returns {ValidationError} Validation error instance
   */
  static invalidPhone(phone) {
    return new ValidationError('Invalid phone format', [
      {
        field: 'phone',
        message: 'Please provide a valid phone number',
        value: phone,
        code: 'invalid_phone',
      },
    ]);
  }

  /**
   * Create validation error for password too short
   * @param {number} minLength - Minimum required length
   * @returns {ValidationError} Validation error instance
   */
  static passwordTooShort(minLength = 8) {
    return new ValidationError('Password too short', [
      {
        field: 'password',
        message: `Password must be at least ${minLength} characters long`,
        code: 'password_too_short',
      },
    ]);
  }

  /**
   * Create validation error for password mismatch
   * @returns {ValidationError} Validation error instance
   */
  static passwordMismatch() {
    return new ValidationError('Passwords do not match', [
      {
        field: 'confirmPassword',
        message: 'Passwords do not match',
        code: 'password_mismatch',
      },
    ]);
  }

  /**
   * Create validation error for file upload issues
   * @param {string} message - Error message
   * @param {string} field - Field name
   * @returns {ValidationError} Validation error instance
   */
  static fileUploadError(message, field = 'file') {
    return new ValidationError(message, [
      {
        field,
        message,
        code: 'file_upload_error',
      },
    ]);
  }

  /**
   * Create validation error for invalid coordinates
   * @param {string} field - Field name
   * @returns {ValidationError} Validation error instance
   */
  static invalidCoordinates(field = 'coordinates') {
    return new ValidationError('Invalid coordinates', [
      {
        field,
        message: 'Please provide valid latitude and longitude',
        code: 'invalid_coordinates',
      },
    ]);
  }

  /**
   * Create validation error for invalid enum value
   * @param {string} field - Field name
   * @param {Array} validValues - Array of valid values
   * @param {*} value - Invalid value
   * @returns {ValidationError} Validation error instance
   */
  static invalidEnum(field, validValues, value) {
    return new ValidationError(`Invalid value for field '${field}'`, [
      {
        field,
        message: `Value must be one of: ${validValues.join(', ')}`,
        value,
        code: 'invalid_enum',
      },
    ]);
  }
}