/**
 * Order Status Enum
 * Represents the various states an order can be in throughout its lifecycle
 */

export const ORDER_STATUS = {
  /** Order has been created but not yet processed */
  PENDING: 'PENDING',
  
  /** System is searching for available drivers */
  SEARCHING: 'SEARCHING',
  
  /** Order has been offered to specific drivers */
  OFFERED: 'OFFERED',
  
  /** Driver has accepted the order */
  ACCEPTED: 'ACCEPTED',
  
  /** Driver has rejected the order */
  REJECTED_BY_DRIVER: 'REJECTED_BY_DRIVER',
  
  /** Driver is on the way to pickup location */
  DRIVER_EN_ROUTE_TO_PICKUP: 'DRIVER_EN_ROUTE_TO_PICKUP',
  
  /** Driver has arrived at pickup location */
  ARRIVED_AT_PICKUP: 'ARRIVED_AT_PICKUP',
  
  /** Driver has picked up the package */
  PACKAGE_PICKED_UP: 'PACKAGE_PICKED_UP',
  
  /** Package is in transit to destination */
  IN_TRANSIT: 'IN_TRANSIT',
  
  /** Driver has arrived at dropoff location */
  ARRIVED_AT_DROPOFF: 'ARRIVED_AT_DROPOFF',
  
  /** Package has been delivered */
  DELIVERED: 'DELIVERED',
  
  /** Order has been completed and settled */
  COMPLETED: 'COMPLETED',
  
  /** Order was cancelled by the customer */
  CANCELLED_BY_USER: 'CANCELLED_BY_USER',
  
  /** Order was cancelled by the driver */
  CANCELLED_BY_DRIVER: 'CANCELLED_BY_DRIVER',
  
  /** Order was cancelled by the system */
  CANCELLED_BY_SYSTEM: 'CANCELLED_BY_SYSTEM',
  
  /** Order is under dispute */
  DISPUTED: 'DISPUTED',
  
  /** Order failed to complete */
  FAILED: 'FAILED',
};

/**
 * Check if order status is active (in progress)
 * @param {string} status - Order status
 * @returns {boolean} True if status is active
 */
export const isActiveStatus = (status) => {
  const activeStatuses = [
    ORDER_STATUS.ACCEPTED,
    ORDER_STATUS.DRIVER_EN_ROUTE_TO_PICKUP,
    ORDER_STATUS.ARRIVED_AT_PICKUP,
    ORDER_STATUS.PACKAGE_PICKED_UP,
    ORDER_STATUS.IN_TRANSIT,
    ORDER_STATUS.ARRIVED_AT_DROPOFF,
  ];
  
  return activeStatuses.includes(status);
};

/**
 * Check if order status is completed
 * @param {string} status - Order status
 * @returns {boolean} True if status is completed
 */
export const isCompletedStatus = (status) => {
  const completedStatuses = [
    ORDER_STATUS.COMPLETED,
    ORDER_STATUS.CANCELLED_BY_USER,
    ORDER_STATUS.CANCELLED_BY_DRIVER,
    ORDER_STATUS.CANCELLED_BY_SYSTEM,
    ORDER_STATUS.FAILED,
  ];
  
  return completedStatuses.includes(status);
};

/**
 * Check if order status is cancelled
 * @param {string} status - Order status
 * @returns {boolean} True if status is cancelled
 */
export const isCancelledStatus = (status) => {
  const cancelledStatuses = [
    ORDER_STATUS.CANCELLED_BY_USER,
    ORDER_STATUS.CANCELLED_BY_DRIVER,
    ORDER_STATUS.CANCELLED_BY_SYSTEM,
  ];
  
  return cancelledStatuses.includes(status);
};

/**
 * Get user-friendly status description
 * @param {string} status - Order status
 * @returns {string} Human-readable description
 */
export const getStatusDescription = (status) => {
  const descriptions = {
    [ORDER_STATUS.PENDING]: 'Order received and being processed',
    [ORDER_STATUS.SEARCHING]: 'Looking for available drivers',
    [ORDER_STATUS.OFFERED]: 'Order offered to drivers',
    [ORDER_STATUS.ACCEPTED]: 'Driver accepted your order',
    [ORDER_STATUS.REJECTED_BY_DRIVER]: 'Driver rejected the order',
    [ORDER_STATUS.DRIVER_EN_ROUTE_TO_PICKUP]: 'Driver is on the way to pickup',
    [ORDER_STATUS.ARRIVED_AT_PICKUP]: 'Driver has arrived at pickup location',
    [ORDER_STATUS.PACKAGE_PICKED_UP]: 'Package has been picked up',
    [ORDER_STATUS.IN_TRANSIT]: 'Package is in transit',
    [ORDER_STATUS.ARRIVED_AT_DROPOFF]: 'Driver has arrived at destination',
    [ORDER_STATUS.DELIVERED]: 'Package has been delivered',
    [ORDER_STATUS.COMPLETED]: 'Order completed successfully',
    [ORDER_STATUS.CANCELLED_BY_USER]: 'Order cancelled by customer',
    [ORDER_STATUS.CANCELLED_BY_DRIVER]: 'Order cancelled by driver',
    [ORDER_STATUS.CANCELLED_BY_SYSTEM]: 'Order cancelled by system',
    [ORDER_STATUS.DISPUTED]: 'Order is under dispute',
    [ORDER_STATUS.FAILED]: 'Order failed to complete',
  };
  
  return descriptions[status] || 'Unknown status';
};