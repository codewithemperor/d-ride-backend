import { signup, login, requestPasswordReset, verifyOtp, setNewPassword, logout } from './auth.service.js';
import { authValidators } from './auth.validator.js';
import { successResponse, errorResponse, validationErrorResponse } from '../../shared/utils/response.js';
import { ValidationError } from '../../shared/errors/index.js';
import { logger } from '../../shared/utils/logger.js';

/**
 * User signup controller
 */
export const signupController = async (req, res, next) => {
  try {
    // Validate request body
    const { error, value } = authValidators.signupSchema.validate(req.body);
    
    if (error) {
      return validationErrorResponse(res, error.details);
    }

    // Call signup service
    const result = await signup(value);

    // Return success response
    return successResponse(
      res,
      'User registered successfully',
      result,
      201
    );
  } catch (error) {
    logger.error('Signup controller error:', error);
    next(error);
  }
};

/**
 * User login controller
 */
export const loginController = async (req, res, next) => {
  try {
    // Validate request body
    const { error, value } = authValidators.loginSchema.validate(req.body);
    
    if (error) {
      return validationErrorResponse(res, error.details);
    }

    // Call login service
    const result = await login(value.email, value.password);

    // Return success response
    return successResponse(
      res,
      'Login successful',
      result
    );
  } catch (error) {
    logger.error('Login controller error:', error);
    next(error);
  }
};

/**
 * Request password reset controller
 */
export const requestPasswordResetController = async (req, res, next) => {
  try {
    // Validate request body
    const { error, value } = authValidators.resetPasswordRequestSchema.validate(req.body);
    
    if (error) {
      return validationErrorResponse(res, error.details);
    }

    // Call request password reset service
    const result = await requestPasswordReset(value.email);

    // Return success response
    return successResponse(
      res,
      result.message
    );
  } catch (error) {
    logger.error('Request password reset controller error:', error);
    next(error);
  }
};

/**
 * Verify OTP controller
 */
export const verifyOtpController = async (req, res, next) => {
  try {
    // Validate request body
    const { error, value } = authValidators.verifyOtpSchema.validate(req.body);
    
    if (error) {
      return validationErrorResponse(res, error.details);
    }

    // Call verify OTP service
    const result = await verifyOtp(value.email, value.otp);

    // Return success response
    return successResponse(
      res,
      'OTP verified successfully',
      result
    );
  } catch (error) {
    logger.error('Verify OTP controller error:', error);
    next(error);
  }
};

/**
 * Set new password controller
 */
export const setNewPasswordController = async (req, res, next) => {
  try {
    // Validate request body
    const { error, value } = authValidators.setNewPasswordSchema.validate(req.body);
    
    if (error) {
      return validationErrorResponse(res, error.details);
    }

    // Call set new password service
    const result = await setNewPassword(value.resetToken, value.newPassword);

    // Return success response
    return successResponse(
      res,
      result.message
    );
  } catch (error) {
    logger.error('Set new password controller error:', error);
    next(error);
  }
};

/**
 * User logout controller
 */
export const logoutController = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const token = req.token;

    // Call logout service
    const result = await logout(userId, token);

    // Return success response
    return successResponse(
      res,
      result.message
    );
  } catch (error) {
    logger.error('Logout controller error:', error);
    next(error);
  }
};