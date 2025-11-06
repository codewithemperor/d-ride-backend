import jwt from 'jsonwebtoken';
import { config } from '../../config/index.js';

/**
 * Generate JWT token
 * @param {Object} payload - Token payload
 * @param {string} expiresIn - Token expiry (e.g., '7d', '1h')
 * @returns {string} JWT token
 */
export const generateToken = (payload, expiresIn = null) => {
  try {
    const options = {
      expiresIn: expiresIn || config.jwt.expiry,
    };

    const token = jwt.sign(payload, config.jwt.secret, options);
    return token;
  } catch (error) {
    throw new Error('Token generation failed');
  }
};

/**
 * Verify JWT token
 * @param {string} token - JWT token to verify
 * @returns {Object} Decoded token payload
 * @throws {Error} If token is invalid or expired
 */
export const verifyToken = (token) => {
  try {
    const decoded = jwt.verify(token, config.jwt.secret);
    return decoded;
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new Error('Token expired');
    } else if (error.name === 'JsonWebTokenError') {
      throw new Error('Invalid token');
    } else {
      throw new Error('Token verification failed');
    }
  }
};

/**
 * Generate refresh token
 * @param {string} userId - User ID
 * @returns {string} Refresh token
 */
export const generateRefreshToken = (userId) => {
  try {
    const payload = {
      userId,
      type: 'refresh',
    };

    const refreshToken = generateToken(payload, '30d');
    return refreshToken;
  } catch (error) {
    throw new Error('Refresh token generation failed');
  }
};

/**
 * Generate access token
 * @param {Object} user - User object
 * @returns {string} Access token
 */
export const generateAccessToken = (user) => {
  try {
    const payload = {
      userId: user.id,
      email: user.email,
      role: user.role,
      type: 'access',
    };

    const accessToken = generateToken(payload);
    return accessToken;
  } catch (error) {
    throw new Error('Access token generation failed');
  }
};

/**
 * Generate both access and refresh tokens
 * @param {Object} user - User object
 * @returns {Object} Object containing access and refresh tokens
 */
export const generateAuthTokens = (user) => {
  try {
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user.id);

    return {
      accessToken,
      refreshToken,
      expiresIn: config.jwt.expiry,
    };
  } catch (error) {
    throw new Error('Auth tokens generation failed');
  }
};

/**
 * Decode token without verification (for extracting payload)
 * @param {string} token - JWT token
 * @returns {Object} Decoded payload
 */
export const decodeToken = (token) => {
  try {
    const decoded = jwt.decode(token);
    return decoded;
  } catch (error) {
    throw new Error('Token decoding failed');
  }
};

/**
 * Check if token is expired
 * @param {string} token - JWT token
 * @returns {boolean} True if token is expired
 */
export const isTokenExpired = (token) => {
  try {
    const decoded = decodeToken(token);
    const now = Math.floor(Date.now() / 1000);
    return decoded.exp < now;
  } catch (error) {
    return true;
  }
};

/**
 * Get token expiry time
 * @param {string} token - JWT token
 * @returns {Date} Expiry date
 */
export const getTokenExpiry = (token) => {
  try {
    const decoded = decodeToken(token);
    return new Date(decoded.exp * 1000);
  } catch (error) {
    throw new Error('Could not get token expiry');
  }
};

/**
 * Generate password reset token
 * @param {string} userId - User ID
 * @returns {string} Password reset token
 */
export const generatePasswordResetToken = (userId) => {
  try {
    const payload = {
      userId,
      type: 'password_reset',
    };

    const resetToken = generateToken(payload, '15m');
    return resetToken;
  } catch (error) {
    throw new Error('Password reset token generation failed');
  }
};

/**
 * Generate email verification token
 * @param {string} userId - User ID
 * @returns {string} Email verification token
 */
export const generateEmailVerificationToken = (userId) => {
  try {
    const payload = {
      userId,
      type: 'email_verification',
    };

    const verificationToken = generateToken(payload, '24h');
    return verificationToken;
  } catch (error) {
    throw new Error('Email verification token generation failed');
  }
};