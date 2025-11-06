import bcrypt from 'bcryptjs';
import crypto from 'crypto';

/**
 * Hash a password using bcrypt
 * @param {string} password - Plain text password
 * @returns {Promise<string>} Hashed password
 */
export const hashPassword = async (password) => {
  try {
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    return hashedPassword;
  } catch (error) {
    throw new Error('Password hashing failed');
  }
};

/**
 * Compare a plain password with a hashed password
 * @param {string} plainPassword - Plain text password
 * @param {string} hashedPassword - Hashed password
 * @returns {Promise<boolean>} True if passwords match
 */
export const comparePassword = async (plainPassword, hashedPassword) => {
  try {
    const isMatch = await bcrypt.compare(plainPassword, hashedPassword);
    return isMatch;
  } catch (error) {
    throw new Error('Password comparison failed');
  }
};

/**
 * Generate a 6-digit numeric OTP
 * @returns {string} 6-digit OTP
 */
export const generateOTP = () => {
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  return otp;
};

/**
 * Generate a secure random token
 * @param {number} length - Token length in bytes
 * @returns {string} Hex encoded random token
 */
export const generateRandomToken = (length = 32) => {
  try {
    const buffer = crypto.randomBytes(length);
    return buffer.toString('hex');
  } catch (error) {
    throw new Error('Token generation failed');
  }
};

/**
 * Generate a secure random string for various purposes
 * @param {number} length - Desired string length
 * @returns {string} Random alphanumeric string
 */
export const generateRandomString = (length = 16) => {
  try {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    const randomValues = crypto.randomBytes(length);
    
    for (let i = 0; i < length; i++) {
      result += chars[randomValues[i] % chars.length];
    }
    
    return result;
  } catch (error) {
    throw new Error('Random string generation failed');
  }
};

/**
 * Generate a numeric verification code
 * @param {number} length - Code length
 * @returns {string} Numeric verification code
 */
export const generateVerificationCode = (length = 6) => {
  try {
    const min = Math.pow(10, length - 1);
    const max = Math.pow(10, length) - 1;
    const code = Math.floor(min + Math.random() * (max - min + 1));
    return code.toString();
  } catch (error) {
    throw new Error('Verification code generation failed');
  }
};

/**
 * Hash data using SHA-256
 * @param {string} data - Data to hash
 * @returns {string} Hex encoded hash
 */
export const hashData = (data) => {
  try {
    const hash = crypto.createHash('sha256').update(data).digest('hex');
    return hash;
  } catch (error) {
    throw new Error('Data hashing failed');
  }
};

/**
 * Generate a unique ID with prefix
 * @param {string} prefix - ID prefix
 * @returns {string} Unique ID
 */
export const generateUniqueId = (prefix = '') => {
  try {
    const timestamp = Date.now().toString();
    const random = Math.random().toString(36).substr(2, 9);
    return `${prefix}${timestamp}${random}`;
  } catch (error) {
    throw new Error('Unique ID generation failed');
  }
};

/**
 * Encrypt sensitive data (for temporary storage)
 * @param {string} data - Data to encrypt
 * @param {string} secret - Encryption secret
 * @returns {string} Encrypted data
 */
export const encryptData = (data, secret) => {
  try {
    const algorithm = 'aes-256-cbc';
    const key = crypto.scryptSync(secret, 'salt', 32);
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv(algorithm, key, iv);
    
    let encrypted = cipher.update(data, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    return iv.toString('hex') + ':' + encrypted;
  } catch (error) {
    throw new Error('Data encryption failed');
  }
};

/**
 * Decrypt sensitive data
 * @param {string} encryptedData - Encrypted data
 * @param {string} secret - Decryption secret
 * @returns {string} Decrypted data
 */
export const decryptData = (encryptedData, secret) => {
  try {
    const algorithm = 'aes-256-cbc';
    const key = crypto.scryptSync(secret, 'salt', 32);
    const parts = encryptedData.split(':');
    const iv = Buffer.from(parts[0], 'hex');
    const encrypted = parts[1];
    
    const decipher = crypto.createDecipheriv(algorithm, key, iv);
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
  } catch (error) {
    throw new Error('Data decryption failed');
  }
};