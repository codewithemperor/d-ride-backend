import { prisma } from '../../config/database.js';
import { hashPassword, comparePassword, generateOTP, generateRandomToken } from '../../shared/utils/crypto.js';
import { generateAccessToken } from '../../shared/utils/jwt.js';
import { setWithExpiry, getJSON, deleteKey } from '../../config/redis.js';
import { logger } from '../../shared/utils/logger.js';
import { ValidationError, UnauthorizedError } from '../../shared/errors/index.js';
import { ROLES } from '../../config/constants.js';

/**
 * User signup service
 * @param {Object} userData - User registration data
 * @returns {Promise<Object>} User and token
 */
export const signup = async (userData) => {
  const { email, phoneNumber, password, role, fullName, locationState } = userData;

  try {
    // Check if email already exists
    const existingEmail = await prisma.user.findUnique({
      where: { email },
    });

    if (existingEmail) {
      throw ValidationError.invalidField('email', 'Email already exists');
    }

    // Check if phone number already exists
    const existingPhone = await prisma.user.findUnique({
      where: { phone: phoneNumber },
    });

    if (existingPhone) {
      throw ValidationError.invalidField('phoneNumber', 'Phone number already exists');
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Create user
    const user = await prisma.user.create({
      data: {
        email,
        phone: phoneNumber,
        password: hashedPassword,
        role,
        fullName,
        locationState: role === ROLES.DRIVER ? locationState : null,
      },
    });

    // If role is DRIVER, create driver record
    if (role === ROLES.DRIVER) {
      await prisma.driver.create({
        data: {
          userId: user.id,
          vehicleType: '',
          vehicleModel: '',
          plateNumber: '',
        },
      });
    }

    // Generate access token
    const token = generateAccessToken(user);

    logger.info(`New user registered: ${email}, role: ${role}`);

    return {
      user: {
        id: user.id,
        email: user.email,
        phone: user.phone,
        role: user.role,
        fullName: user.fullName,
        locationState: user.locationState,
      },
      token,
    };
  } catch (error) {
    logger.error('Signup service error:', error);
    throw error;
  }
};

/**
 * User login service
 * @param {string} email - User email
 * @param {string} password - User password
 * @returns {Promise<Object>} User and token
 */
export const login = async (email, password) => {
  try {
    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        driver: true,
      },
    });

    if (!user) {
      throw UnauthorizedError.invalidCredentials();
    }

    // Check if user is active
    if (!user.isActive || user.isDeleted) {
      throw UnauthorizedError.accountDisabled();
    }

    // Verify password
    const isPasswordValid = await comparePassword(password, user.password);

    if (!isPasswordValid) {
      throw UnauthorizedError.invalidCredentials();
    }

    // If user is DRIVER, update status to ONLINE
    if (user.role === ROLES.DRIVER && user.driver) {
      await prisma.driver.update({
        where: { userId: user.id },
        data: { status: 'ONLINE' },
      });
    }

    // Generate access token
    const token = generateAccessToken(user);

    logger.info(`User logged in: ${email}, role: ${user.role}`);

    return {
      user: {
        id: user.id,
        email: user.email,
        phone: user.phone,
        role: user.role,
        fullName: user.fullName,
        locationState: user.locationState,
        driver: user.driver ? {
          id: user.driver.id,
          status: user.driver.status,
          isAvailable: user.driver.isAvailable,
          overallKycStatus: user.driver.overallKycStatus,
        } : null,
      },
      token,
    };
  } catch (error) {
    logger.error('Login service error:', error);
    throw error;
  }
};

/**
 * Request password reset
 * @param {string} email - User email
 * @returns {Promise<string>} Success message
 */
export const requestPasswordReset = async (email) => {
  try {
    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      // Don't reveal if user exists or not for security
      return { message: 'If email exists, OTP will be sent' };
    }

    // Generate 6-digit OTP
    const otp = generateOTP();

    // Store OTP in Redis with 60 seconds TTL
    const otpData = {
      otp,
      expiresAt: Date.now() + 60 * 1000, // 60 seconds
      email,
    };

    await setWithExpiry(`otp:${email}`, otpData, 60);

    // TODO: Send OTP via email/SMS (call notification service)
    // For now, just log it
    logger.info(`OTP generated for ${email}: ${otp}`);

    return { message: 'OTP sent to your email' };
  } catch (error) {
    logger.error('Request password reset error:', error);
    throw error;
  }
};

/**
 * Verify OTP
 * @param {string} email - User email
 * @param {string} otp - OTP to verify
 * @returns {Promise<Object>} Reset token
 */
export const verifyOtp = async (email, otp) => {
  try {
    // Retrieve OTP from Redis
    const otpData = await getJSON(`otp:${email}`);

    if (!otpData) {
      throw ValidationError.invalidField('otp', 'OTP expired or invalid');
    }

    // Verify OTP matches
    if (otpData.otp !== otp) {
      throw ValidationError.invalidField('otp', 'Invalid OTP');
    }

    // Check if OTP is expired
    if (Date.now() > otpData.expiresAt) {
      throw ValidationError.invalidField('otp', 'OTP expired');
    }

    // Generate temporary reset token
    const resetToken = generateRandomToken(32);

    // Store reset token in Redis with 5 minutes TTL
    await setWithExpiry(`reset:${resetToken}`, email, 300);

    // Delete OTP from Redis
    await deleteKey(`otp:${email}`);

    logger.info(`OTP verified for ${email}`);

    return { resetToken };
  } catch (error) {
    logger.error('Verify OTP error:', error);
    throw error;
  }
};

/**
 * Set new password
 * @param {string} resetToken - Reset token
 * @param {string} newPassword - New password
 * @returns {Promise<string>} Success message
 */
export const setNewPassword = async (resetToken, newPassword) => {
  try {
    // Retrieve email from Redis
    const email = await getJSON(`reset:${resetToken}`);

    if (!email) {
      throw ValidationError.invalidField('resetToken', 'Invalid or expired reset token');
    }

    // Hash new password
    const hashedPassword = await hashPassword(newPassword);

    // Update user password
    await prisma.user.update({
      where: { email },
      data: { password: hashedPassword },
    });

    // Delete reset token from Redis
    await deleteKey(`reset:${resetToken}`);

    logger.info(`Password reset successful for ${email}`);

    return { message: 'Password reset successful' };
  } catch (error) {
    logger.error('Set new password error:', error);
    throw error;
  }
};

/**
 * User logout
 * @param {string} userId - User ID
 * @param {string} token - JWT token
 * @returns {Promise<string>} Success message
 */
export const logout = async (userId, token) => {
  try {
    // Get user details
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { driver: true },
    });

    if (!user) {
      throw UnauthorizedError.accountNotFound();
    }

    // If user is DRIVER, update status to OFFLINE
    if (user.role === ROLES.DRIVER && user.driver) {
      await prisma.driver.update({
        where: { userId },
        data: { 
          status: 'OFFLINE',
          isAvailable: false,
        },
      });
    }

    // TODO: Invalidate token by adding to Redis blacklist
    // For now, just log the logout
    logger.info(`User logged out: ${user.email}`);

    return { message: 'Logout successful' };
  } catch (error) {
    logger.error('Logout error:', error);
    throw error;
  }
};