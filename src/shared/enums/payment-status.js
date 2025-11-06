/**
 * Payment Status Enum
 * Represents the various states of payment processing
 */

export const PAYMENT_STATUS = {
  /** Payment is pending processing */
  PENDING: 'PENDING',
  
  /** Payment has been successfully processed */
  PAID: 'PAID',
  
  /** Payment processing failed */
  FAILED: 'FAILED',
  
  /** Payment has been refunded */
  REFUNDED: 'REFUNDED',
};

/**
 * Check if payment status is successful
 * @param {string} status - Payment status
 * @returns {boolean} True if payment is successful
 */
export const isPaymentSuccessful = (status) => {
  return status === PAYMENT_STATUS.PAID;
};

/**
 * Check if payment status is pending
 * @param {string} status - Payment status
 * @returns {boolean} True if payment is pending
 */
export const isPaymentPending = (status) => {
  return status === PAYMENT_STATUS.PENDING;
};

/**
 * Check if payment status is failed
 * @param {string} status - Payment status
 * @returns {boolean} True if payment is failed
 */
export const isPaymentFailed = (status) => {
  return status === PAYMENT_STATUS.FAILED;
};

/**
 * Check if payment status is refunded
 * @param {string} status - Payment status
 * @returns {boolean} True if payment is refunded
 */
export const isPaymentRefunded = (status) => {
  return status === PAYMENT_STATUS.REFUNDED;
};

/**
 * Get user-friendly payment status description
 * @param {string} status - Payment status
 * @returns {string} Human-readable description
 */
export const getPaymentStatusDescription = (status) => {
  const descriptions = {
    [PAYMENT_STATUS.PENDING]: 'Payment is being processed',
    [PAYMENT_STATUS.PAID]: 'Payment completed successfully',
    [PAYMENT_STATUS.FAILED]: 'Payment processing failed',
    [PAYMENT_STATUS.REFUNDED]: 'Payment has been refunded',
  };
  
  return descriptions[status] || 'Unknown payment status';
};

/**
 * Get payment status color for UI
 * @param {string} status - Payment status
 * @returns {string} Color name or hex code
 */
export const getPaymentStatusColor = (status) => {
  const colors = {
    [PAYMENT_STATUS.PENDING]: 'orange',
    [PAYMENT_STATUS.PAID]: 'green',
    [PAYMENT_STATUS.FAILED]: 'red',
    [PAYMENT_STATUS.REFUNDED]: 'blue',
  };
  
  return colors[status] || 'gray';
};