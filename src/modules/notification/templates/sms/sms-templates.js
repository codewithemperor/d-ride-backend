/**
 * SMS templates for various notifications
 */

/**
 * OTP SMS template
 * @param {Object} data - OTP data
 * @returns {string} SMS message
 */
export const otpSmsTemplate = (data) => {
  const { otp, purpose } = data;
  
  let message = '';
  
  switch (purpose) {
    case 'login':
      message = `Your D-Ride login OTP is: ${otp}. Valid for 60 seconds. Do not share this code.`;
      break;
    case 'registration':
      message = `Welcome to D-Ride! Your verification OTP is: ${otp}. Valid for 60 seconds. Do not share this code.`;
      break;
    case 'password_reset':
      message = `Your D-Ride password reset OTP is: ${otp}. Valid for 60 seconds. Do not share this code.`;
      break;
    default:
      message = `Your D-Ride OTP is: ${otp}. Valid for 60 seconds. Do not share this code.`;
  }
  
  return message;
};

/**
 * Order status SMS template
 * @param {Object} data - Order data
 * @returns {string} SMS message
 */
export const orderStatusSmsTemplate = (data) => {
  const { status, orderId, driverName, fare, customerName, pickupAddress, dropoffAddress } = data;
  
  switch (status) {
    case 'DRIVER_ASSIGNED':
      return `D-Ride: Driver ${driverName} assigned to your order #${orderId}. Track your delivery in the app.`;
      
    case 'DRIVER_EN_ROUTE':
      return `D-Ride: ${driverName} is on the way to pickup location for order #${orderId}.`;
      
    case 'DRIVER_ARRIVED_PICKUP':
      return `D-Ride: ${driverName} has arrived at pickup location for order #${orderId}.`;
      
    case 'PACKAGE_PICKED_UP':
      return `D-Ride: Your package has been picked up for order #${orderId}. On the way to destination.`;
      
    case 'DRIVER_ARRIVED_DROPOFF':
      return `D-Ride: ${driverName} has arrived at destination for order #${orderId}.`;
      
    case 'DELIVERED':
      return `D-Ride: Order #${orderId} delivered successfully! Fare: ₦${fare}. Thank you for using D-Ride!`;
      
    case 'CANCELLED':
      return `D-Ride: Order #${orderId} has been cancelled. Refund will be processed if applicable.`;
      
    case 'SEARCHING':
      return `D-Ride: Searching for drivers for your order #${orderId}. You'll be notified when a driver is assigned.`;
      
    default:
      return `D-Ride: Your order #${orderId} status is now ${status}. Check the app for details.`;
  }
};

/**
 * Driver notification SMS template
 * @param {Object} data - Driver notification data
 * @returns {string} SMS message
 */
export const driverNotificationSmsTemplate = (data) => {
  const { type, orderId, fare, customerName, customerPhone, pickupAddress, dropoffAddress } = data;
  
  switch (type) {
    case 'NEW_ORDER':
      return `D-Ride: New delivery request! Order #${orderId}. Fare: ₦${fare}. Pickup: ${pickupAddress?.substring(0, 50)}${pickupAddress?.length > 50 ? '...' : ''}. Open app to accept.`;
      
    case 'ORDER_CANCELLED':
      return `D-Ride: Order #${orderId} has been cancelled by customer.`;
      
    case 'ORDER_ACCEPTED_BY_OTHER':
      return `D-Ride: Order #${orderId} has been accepted by another driver.`;
      
    case 'PAYMENT_RECEIVED':
      return `D-Ride: Payment of ₦${fare} received for order #${orderId}. Check your earnings in the app.`;
      
    case 'KYC_APPROVED':
      return `D-Ride: Congratulations! Your KYC has been approved. You can now accept orders.`;
      
    case 'KYC_REJECTED':
      return `D-Ride: Your KYC verification was rejected. Please update your documents and try again.`;
      
    case 'WEEKLY_EARNINGS':
      return `D-Ride: Weekly summary! You earned ₦${fare} from ${customerName} deliveries. Keep up the great work!`;
      
    case 'RATING_RECEIVED':
      return `D-Ride: You received ${fare} stars for order #${orderId}. Customer: ${customerName}.`;
      
    default:
      return `D-Ride: ${type}. Check your app for details.`;
  }
};

/**
 * Welcome SMS template
 * @param {Object} data - User data
 * @returns {string} SMS message
 */
export const welcomeSmsTemplate = (data) => {
  const { fullName } = data;
  
  return `Welcome to D-Ride, ${fullName}! Your trusted delivery partner. Download our app to start sending packages. Safe, fast, and reliable!`;
};

/**
 * KYC reminder SMS template
 * @param {Object} data - Driver data
 * @returns {string} SMS message
 */
export const kycReminderSmsTemplate = (data) => {
  const { fullName, missingDocuments } = data;
  
  return `D-Ride: Hi ${fullName}, please complete your KYC verification to start accepting orders. Missing: ${missingDocuments.join(', ')}. Upload documents in the app.`;
};

/**
 * Payment reminder SMS template
 * @param {Object} data - Payment data
 * @returns {string} SMS message
 */
export const paymentReminderSmsTemplate = (data) => {
  const { orderId, fare, dueDate } = data;
  
  return `D-Ride: Payment reminder for order #${orderId}. Amount: ₦${fare}. Due by: ${dueDate}. Please pay to avoid service interruption.`;
};

/**
 * Promotional SMS template
 * @param {Object} data - Promotion data
 * @returns {string} SMS message
 */
export const promotionalSmsTemplate = (data) => {
  const { title, description, discountCode, validUntil } = data;
  
  let message = `D-Ride: ${title}! ${description}`;
  if (discountCode) {
    message += ` Use code: ${discountCode}`;
  }
  if (validUntil) {
    message += ` Valid until: ${validUntil}`;
  }
  message += ' T&Cs apply.';
  
  return message;
};

/**
 * Account verification SMS template
 * @param {Object} data - Verification data
 * @returns {string} SMS message
 */
export const accountVerificationSmsTemplate = (data) => {
  const { fullName, verificationLink } = data;
  
  return `D-Ride: Hi ${fullName}, please verify your account to continue using our services: ${verificationLink}. Link expires in 24 hours.`;
};

/**
 * Safety alert SMS template
 * @param {Object} data - Safety alert data
 * @returns {string} SMS message
 */
export const safetyAlertSmsTemplate = (data) => {
  const { alertType, orderId, driverName, location } = data;
  
  switch (alertType) {
    case 'EMERGENCY':
      return `D-Ride EMERGENCY: Driver ${driverName} reported emergency for order #${orderId}. Location: ${location}. Emergency services have been notified.`;
      
    case 'SOS_ACTIVATED':
      return `D-Ride: SOS activated for order #${orderId}. Driver: ${driverName}. Location: ${location}. Our team is responding.`;
      
    case 'UNUSUAL_ACTIVITY':
      return `D-Ride: Unusual activity detected for order #${orderId}. Please check your app and contact support if needed.`;
      
    default:
      return `D-Ride: Safety alert for order #${orderId}. Please check your app immediately.`;
  }
};

/**
 * Service maintenance SMS template
 * @param {Object} data - Maintenance data
 * @returns {string} SMS message
 */
export const maintenanceSmsTemplate = (data) => {
  const { startTime, endTime, affectedServices } = data;
  
  return `D-Ride: Scheduled maintenance from ${startTime} to ${endTime}. Services affected: ${affectedServices.join(', ')}. We apologize for any inconvenience.`;
};

/**
 * Refund processed SMS template
 * @param {Object} data - Refund data
 * @returns {string} SMS message
 */
export const refundSmsTemplate = (data) => {
  const { orderId, amount, reason, processingDays } = data;
  
  let message = `D-Ride: Refund of ₦${amount} processed for order #${orderId}`;
  if (reason) {
    message += `. Reason: ${reason}`;
  }
  if (processingDays) {
    message += `. Will appear in your account within ${processingDays} business days`;
  }
  message += '.';
  
  return message;
};