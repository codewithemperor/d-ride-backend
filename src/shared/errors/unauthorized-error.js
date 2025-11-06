import { AppError } from './app-error.js';

/**
 * Authentication/Authorization error class
 * Used for authentication and authorization failures
 */

export class UnauthorizedError extends AppError {
  /**
   * Create a new UnauthorizedError
   * @param {string} message - Error message
   * @param {string} code - Error code
   */
  constructor(message = 'Unauthorized', code = 'UNAUTHORIZED') {
    super(message, 401, true);
    this.name = 'UnauthorizedError';
    this.code = code;
  }

  /**
   * Create error for missing authentication token
   * @returns {UnauthorizedError} Missing token error
   */
  static missingToken() {
    return new UnauthorizedError('Authentication token is required', 'MISSING_TOKEN');
  }

  /**
   * Create error for invalid authentication token
   * @returns {UnauthorizedError} Invalid token error
   */
  static invalidToken() {
    return new UnauthorizedError('Invalid authentication token', 'INVALID_TOKEN');
  }

  /**
   * Create error for expired authentication token
   * @returns {UnauthorizedError} Expired token error
   */
  static tokenExpired() {
    return new UnauthorizedError('Authentication token has expired', 'TOKEN_EXPIRED');
  }

  /**
   * Create error for invalid credentials
   * @returns {UnauthorizedError} Invalid credentials error
   */
  static invalidCredentials() {
    return new UnauthorizedError('Invalid email or password', 'INVALID_CREDENTIALS');
  }

  /**
   * Create error for account not found
   * @returns {UnauthorizedError} Account not found error
   */
  static accountNotFound() {
    return new UnauthorizedError('Account not found', 'ACCOUNT_NOT_FOUND');
  }

  /**
   * Create error for account disabled
   * @returns {UnauthorizedError} Account disabled error
   */
  static accountDisabled() {
    return new UnauthorizedError('Account has been disabled', 'ACCOUNT_DISABLED');
  }

  /**
   * Create error for account not verified
   * @returns {UnauthorizedError} Account not verified error
   */
  static accountNotVerified() {
    return new UnauthorizedError('Account has not been verified', 'ACCOUNT_NOT_VERIFIED');
  }

  /**
   * Create error for insufficient permissions
   * @param {string} requiredRole - Required role
   * @returns {UnauthorizedError} Insufficient permissions error
   */
  static insufficientPermissions(requiredRole) {
    return new UnauthorizedError(
      `Insufficient permissions. Required role: ${requiredRole}`,
      'INSUFFICIENT_PERMISSIONS'
    );
  }

  /**
   * Create error for session expired
   * @returns {UnauthorizedError} Session expired error
   */
  static sessionExpired() {
    return new UnauthorizedError('Session has expired', 'SESSION_EXPIRED');
  }

  /**
   * Create error for too many login attempts
   * @returns {UnauthorizedError} Too many attempts error
   */
  static tooManyAttempts() {
    return new UnauthorizedError(
      'Too many login attempts. Please try again later.',
      'TOO_MANY_ATTEMPTS'
    );
  }

  /**
   * Create error for password reset required
   * @returns {UnauthorizedError} Password reset required error
   */
  static passwordResetRequired() {
    return new UnauthorizedError(
      'Password reset required',
      'PASSWORD_RESET_REQUIRED'
    );
  }

  /**
   * Create error for email not verified
   * @returns {UnauthorizedError} Email not verified error
   */
  static emailNotVerified() {
    return new UnauthorizedError(
      'Email address has not been verified',
      'EMAIL_NOT_VERIFIED'
    );
  }

  /**
   * Create error for KYC not approved
   * @returns {UnauthorizedError} KYC not approved error
   */
  static kycNotApproved() {
    return new UnauthorizedError(
      'KYC verification not approved',
      'KYC_NOT_APPROVED'
    );
  }

  /**
   * Create error for driver not available
   * @returns {UnauthorizedError} Driver not available error
   */
  static driverNotAvailable() {
    return new UnauthorizedError(
      'Driver is not available',
      'DRIVER_NOT_AVAILABLE'
    );
  }

  /**
   * Create error for invalid OTP
   * @returns {UnauthorizedError} Invalid OTP error
   */
  static invalidOTP() {
    return new UnauthorizedError(
      'Invalid OTP',
      'INVALID_OTP'
    );
  }

  /**
   * Create error for expired OTP
   * @returns {UnauthorizedError} Expired OTP error
   */
  static expiredOTP() {
    return new UnauthorizedError(
      'OTP has expired',
      'EXPIRED_OTP'
    );
  }

  /**
   * Create error for invalid refresh token
   * @returns {UnauthorizedError} Invalid refresh token error
   */
  static invalidRefreshToken() {
    return new UnauthorizedError(
      'Invalid refresh token',
      'INVALID_REFRESH_TOKEN'
    );
  }

  /**
   * Create error for revoked token
   * @returns {UnauthorizedError} Revoked token error
   */
  static tokenRevoked() {
    return new UnauthorizedError(
      'Token has been revoked',
      'TOKEN_REVOKED'
    );
  }
}