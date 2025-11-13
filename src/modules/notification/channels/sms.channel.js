import { logger } from '../../../shared/utils/logger.js';
import { config } from '../../../config/index.js';

// Simple SMS service implementation
// In production, you would use a service like Twilio, Termii, or AWS SNS

/**
 * Send SMS
 * @param {string} phoneNumber - Phone number in international format
 * @param {string} message - SMS message content
 * @returns {Promise<Object>} Send result
 */
export const sendSms = async (phoneNumber, message) => {
  try {
    // Check if SMS service is configured
    if (!config.sms.apiKey) {
      logger.warn('SMS service not configured, skipping SMS send');
      return { success: true, skipped: true, message: 'SMS service not configured' };
    }

    // Validate phone number format
    if (!validatePhoneNumber(phoneNumber)) {
      throw new Error('Invalid phone number format');
    }

    // For now, just log the SMS (in production, integrate with actual SMS service)
    logger.info(`SMS would be sent to: ${phoneNumber}`);
    logger.info(`Message: ${message}`);

    // TODO: Implement actual SMS sending with Twilio, Termii, or similar
    // Example with Twilio:
    /*
    const twilio = require('twilio');
    
    const client = twilio(config.sms.accountSid, config.sms.authToken);
    
    const result = await client.messages.create({
      body: message,
      from: config.sms.fromNumber,
      to: phoneNumber,
    });
    
    logger.info(`SMS sent successfully: ${result.sid}`);
    
    return {
      success: true,
      messageId: result.sid,
    };
    */

    // Example with Termii:
    /*
    const axios = require('axios');
    
    const response = await axios.post('https://api.ng.termii.com/api/sms/send', {
      api_key: config.sms.apiKey,
      to: phoneNumber,
      from: 'D-Ride',
      sms: message,
      type: 'plain',
      channel: 'dnd',
    });
    
    logger.info(`SMS sent successfully: ${response.data.message_id}`);
    
    return {
      success: true,
      messageId: response.data.message_id,
    };
    */

    return {
      success: true,
      messageId: `mock_${Date.now()}`,
      message: 'SMS logged (service not configured)',
    };
  } catch (error) {
    logger.error('Send SMS error:', error);
    throw error;
  }
};

/**
 * Send OTP via SMS
 * @param {string} phoneNumber - Phone number
 * @param {string} otp - OTP code
 * @param {string} purpose - Purpose of OTP (login, registration, etc.)
 * @returns {Promise<Object>} Send result
 */
export const sendOtpSms = async (phoneNumber, otp, purpose = 'verification') => {
  try {
    let message = '';
    
    switch (purpose) {
      case 'login':
        message = `Your D-Ride login OTP is: ${otp}. Valid for 60 seconds.`;
        break;
      case 'registration':
        message = `Welcome to D-Ride! Your verification OTP is: ${otp}. Valid for 60 seconds.`;
        break;
      case 'password_reset':
        message = `Your D-Ride password reset OTP is: ${otp}. Valid for 60 seconds.`;
        break;
      default:
        message = `Your D-Ride OTP is: ${otp}. Valid for 60 seconds.`;
    }

    return await sendSms(phoneNumber, message);
  } catch (error) {
    logger.error('Send OTP SMS error:', error);
    throw error;
  }
};

/**
 * Send order status SMS
 * @param {string} phoneNumber - Phone number
 * @param {Object} orderData - Order information
 * @returns {Promise<Object>} Send result
 */
export const sendOrderStatusSms = async (phoneNumber, orderData) => {
  try {
    const { orderId, status, driverName, fare } = orderData;
    
    let message = '';
    
    switch (status) {
      case 'DRIVER_ASSIGNED':
        message = `D-Ride: Driver ${driverName} has been assigned to your order #${orderId}.`;
        break;
      case 'DRIVER_EN_ROUTE':
        message = `D-Ride: Your driver is on the way to pickup location for order #${orderId}.`;
        break;
      case 'PACKAGE_PICKED_UP':
        message = `D-Ride: Your package has been picked up for order #${orderId}.`;
        break;
      case 'DELIVERED':
        message = `D-Ride: Your package has been delivered for order #${orderId}. Fare: ₦${fare}.`;
        break;
      case 'CANCELLED':
        message = `D-Ride: Your order #${orderId} has been cancelled.`;
        break;
      default:
        message = `D-Ride: Your order #${orderId} status is now ${status}.`;
    }

    return await sendSms(phoneNumber, message);
  } catch (error) {
    logger.error('Send order status SMS error:', error);
    throw error;
  }
};

/**
 * Send driver notification SMS
 * @param {string} phoneNumber - Phone number
 * @param {Object} notificationData - Notification information
 * @returns {Promise<Object>} Send result
 */
export const sendDriverNotificationSms = async (phoneNumber, notificationData) => {
  try {
    const { type, orderId, fare, customerName } = notificationData;
    
    let message = '';
    
    switch (type) {
      case 'NEW_ORDER':
        message = `D-Ride: New delivery request! Order #${orderId}. Fare: ₦${fare}. Customer: ${customerName}.`;
        break;
      case 'ORDER_CANCELLED':
        message = `D-Ride: Order #${orderId} has been cancelled by customer.`;
        break;
      case 'PAYMENT_RECEIVED':
        message = `D-Ride: Payment of ₦${fare} received for order #${orderId}.`;
        break;
      case 'KYC_APPROVED':
        message = `D-Ride: Congratulations! Your KYC has been approved. You can now accept orders.`;
        break;
      case 'KYC_REJECTED':
        message = `D-Ride: Your KYC verification was rejected. Please update your documents.`;
        break;
      default:
        message = `D-Ride: ${type}`;
    }

    return await sendSms(phoneNumber, message);
  } catch (error) {
    logger.error('Send driver notification SMS error:', error);
    throw error;
  }
};

/**
 * Send bulk SMS
 * @param {Array} recipients - Array of recipient objects {phoneNumber, message}
 * @returns {Promise<Object>} Bulk send result
 */
export const sendBulkSms = async (recipients) => {
  try {
    const results = {
      total: recipients.length,
      successful: 0,
      failed: 0,
      details: [],
    };

    for (const recipient of recipients) {
      try {
        const result = await sendSms(recipient.phoneNumber, recipient.message);
        
        if (result.success) {
          results.successful++;
        } else {
          results.failed++;
        }
        
        results.details.push({
          phoneNumber: recipient.phoneNumber,
          result,
        });
      } catch (error) {
        results.failed++;
        results.details.push({
          phoneNumber: recipient.phoneNumber,
          error: error.message,
        });
      }
    }

    return results;
  } catch (error) {
    logger.error('Send bulk SMS error:', error);
    throw error;
  }
};

/**
 * Validate phone number format
 * @param {string} phoneNumber - Phone number to validate
 * @returns {boolean} True if valid
 */
const validatePhoneNumber = (phoneNumber) => {
  // Basic validation for international phone numbers
  const phoneRegex = /^\+[1-9]\d{1,14}$/;
  return phoneRegex.test(phoneNumber);
};

/**
 * Format phone number to international format
 * @param {string} phoneNumber - Phone number to format
 * @returns {string} Formatted phone number
 */
export const formatPhoneNumber = (phoneNumber) => {
  try {
    // Remove all non-digit characters
    let cleaned = phoneNumber.replace(/\D/g, '');
    
    // If starts with 0 (Nigerian format), replace with +234
    if (cleaned.startsWith('0')) {
      cleaned = '234' + cleaned.substring(1);
    }
    
    // If doesn't start with country code, add +234 for Nigeria
    if (!cleaned.startsWith('234')) {
      cleaned = '234' + cleaned;
    }
    
    return '+' + cleaned;
  } catch (error) {
    logger.error('Format phone number error:', error);
    return phoneNumber;
  }
};