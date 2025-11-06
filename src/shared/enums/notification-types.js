/**
 * Notification Types Enum
 * Represents the different types of notifications that can be sent
 */

export const NOTIFICATION_TYPES = {
  /** New order created */
  ORDER_NEW: 'ORDER_NEW',
  
  /** Driver assigned to order */
  DRIVER_ASSIGNED: 'DRIVER_ASSIGNED',
  
  /** Order accepted by driver */
  ORDER_ACCEPTED: 'ORDER_ACCEPTED',
  
  /** Order rejected by driver */
  ORDER_REJECTED: 'ORDER_REJECTED',
  
  /** Package picked up by driver */
  ORDER_PICKED_UP: 'ORDER_PICKED_UP',
  
  /** Order in transit */
  ORDER_IN_TRANSIT: 'ORDER_IN_TRANSIT',
  
  /** Order delivered */
  ORDER_DELIVERED: 'ORDER_DELIVERED',
  
  /** Order completed */
  ORDER_COMPLETED: 'ORDER_COMPLETED',
  
  /** Order cancelled */
  ORDER_CANCELLED: 'ORDER_CANCELLED',
  
  /** KYC documents approved */
  KYC_APPROVED: 'KYC_APPROVED',
  
  /** KYC documents rejected */
  KYC_REJECTED: 'KYC_REJECTED',
  
  /** Payment successful */
  PAYMENT_SUCCESS: 'PAYMENT_SUCCESS',
  
  /** Payment failed */
  PAYMENT_FAILED: 'PAYMENT_FAILED',
  
  /** Driver came online */
  DRIVER_ONLINE: 'DRIVER_ONLINE',
  
  /** Driver went offline */
  DRIVER_OFFLINE: 'DRIVER_OFFLINE',
  
  /** Dispute opened */
  DISPUTE_OPENED: 'DISPUTE_OPENED',
  
  /** Dispute resolved */
  DISPUTE_RESOLVED: 'DISPUTE_RESOLVED',
  
  /** System notification */
  SYSTEM_NOTIFICATION: 'SYSTEM_NOTIFICATION',
};

/**
 * Check if notification is order-related
 * @param {string} type - Notification type
 * @returns {boolean} True if order-related
 */
export const isOrderNotification = (type) => {
  const orderNotifications = [
    NOTIFICATION_TYPES.ORDER_NEW,
    NOTIFICATION_TYPES.DRIVER_ASSIGNED,
    NOTIFICATION_TYPES.ORDER_ACCEPTED,
    NOTIFICATION_TYPES.ORDER_REJECTED,
    NOTIFICATION_TYPES.ORDER_PICKED_UP,
    NOTIFICATION_TYPES.ORDER_IN_TRANSIT,
    NOTIFICATION_TYPES.ORDER_DELIVERED,
    NOTIFICATION_TYPES.ORDER_COMPLETED,
    NOTIFICATION_TYPES.ORDER_CANCELLED,
  ];
  
  return orderNotifications.includes(type);
};

/**
 * Check if notification is KYC-related
 * @param {string} type - Notification type
 * @returns {boolean} True if KYC-related
 */
export const isKycNotification = (type) => {
  const kycNotifications = [
    NOTIFICATION_TYPES.KYC_APPROVED,
    NOTIFICATION_TYPES.KYC_REJECTED,
  ];
  
  return kycNotifications.includes(type);
};

/**
 * Check if notification is payment-related
 * @param {string} type - Notification type
 * @returns {boolean} True if payment-related
 */
export const isPaymentNotification = (type) => {
  const paymentNotifications = [
    NOTIFICATION_TYPES.PAYMENT_SUCCESS,
    NOTIFICATION_TYPES.PAYMENT_FAILED,
  ];
  
  return paymentNotifications.includes(type);
};

/**
 * Check if notification is driver-related
 * @param {string} type - Notification type
 * @returns {boolean} True if driver-related
 */
export const isDriverNotification = (type) => {
  const driverNotifications = [
    NOTIFICATION_TYPES.DRIVER_ONLINE,
    NOTIFICATION_TYPES.DRIVER_OFFLINE,
  ];
  
  return driverNotifications.includes(type);
};

/**
 * Check if notification is dispute-related
 * @param {string} type - Notification type
 * @returns {boolean} True if dispute-related
 */
export const isDisputeNotification = (type) => {
  const disputeNotifications = [
    NOTIFICATION_TYPES.DISPUTE_OPENED,
    NOTIFICATION_TYPES.DISPUTE_RESOLVED,
  ];
  
  return disputeNotifications.includes(type);
};

/**
 * Get user-friendly notification type description
 * @param {string} type - Notification type
 * @returns {string} Human-readable description
 */
export const getNotificationTypeDescription = (type) => {
  const descriptions = {
    [NOTIFICATION_TYPES.ORDER_NEW]: 'New order created',
    [NOTIFICATION_TYPES.DRIVER_ASSIGNED]: 'Driver assigned to your order',
    [NOTIFICATION_TYPES.ORDER_ACCEPTED]: 'Order accepted by driver',
    [NOTIFICATION_TYPES.ORDER_REJECTED]: 'Order rejected by driver',
    [NOTIFICATION_TYPES.ORDER_PICKED_UP]: 'Package picked up',
    [NOTIFICATION_TYPES.ORDER_IN_TRANSIT]: 'Package in transit',
    [NOTIFICATION_TYPES.ORDER_DELIVERED]: 'Package delivered',
    [NOTIFICATION_TYPES.ORDER_COMPLETED]: 'Order completed',
    [NOTIFICATION_TYPES.ORDER_CANCELLED]: 'Order cancelled',
    [NOTIFICATION_TYPES.KYC_APPROVED]: 'KYC documents approved',
    [NOTIFICATION_TYPES.KYC_REJECTED]: 'KYC documents rejected',
    [NOTIFICATION_TYPES.PAYMENT_SUCCESS]: 'Payment successful',
    [NOTIFICATION_TYPES.PAYMENT_FAILED]: 'Payment failed',
    [NOTIFICATION_TYPES.DRIVER_ONLINE]: 'Driver is now online',
    [NOTIFICATION_TYPES.DRIVER_OFFLINE]: 'Driver is now offline',
    [NOTIFICATION_TYPES.DISPUTE_OPENED]: 'Dispute opened',
    [NOTIFICATION_TYPES.DISPUTE_RESOLVED]: 'Dispute resolved',
    [NOTIFICATION_TYPES.SYSTEM_NOTIFICATION]: 'System notification',
  };
  
  return descriptions[type] || 'Unknown notification type';
};

/**
 * Get notification category
 * @param {string} type - Notification type
 * @returns {string} Category name
 */
export const getNotificationCategory = (type) => {
  if (isOrderNotification(type)) return 'order';
  if (isKycNotification(type)) return 'kyc';
  if (isPaymentNotification(type)) return 'payment';
  if (isDriverNotification(type)) return 'driver';
  if (isDisputeNotification(type)) return 'dispute';
  return 'system';
};

/**
 * Get notification priority
 * @param {string} type - Notification type
 * @returns {string} Priority level (high, medium, low)
 */
export const getNotificationPriority = (type) => {
  const highPriority = [
    NOTIFICATION_TYPES.ORDER_NEW,
    NOTIFICATION_TYPES.DRIVER_ASSIGNED,
    NOTIFICATION_TYPES.ORDER_CANCELLED,
    NOTIFICATION_TYPES.PAYMENT_FAILED,
    NOTIFICATION_TYPES.DISPUTE_OPENED,
  ];
  
  const mediumPriority = [
    NOTIFICATION_TYPES.ORDER_ACCEPTED,
    NOTIFICATION_TYPES.ORDER_PICKED_UP,
    NOTIFICATION_TYPES.ORDER_DELIVERED,
    NOTIFICATION_TYPES.KYC_REJECTED,
  ];
  
  if (highPriority.includes(type)) return 'high';
  if (mediumPriority.includes(type)) return 'medium';
  return 'low';
};