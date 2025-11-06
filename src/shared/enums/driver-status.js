/**
 * Driver Status Enum
 * Represents the availability and activity status of drivers
 */

export const DRIVER_STATUS = {
  /** Driver is offline and not available for orders */
  OFFLINE: 'OFFLINE',
  
  /** Driver is online and available for orders */
  ONLINE: 'ONLINE',
  
  /** Driver is currently busy with an order */
  BUSY: 'BUSY',
  
  /** Driver is temporarily unavailable */
  UNAVAILABLE: 'UNAVAILABLE',
};

/**
 * Check if driver is offline
 * @param {string} status - Driver status
 * @returns {boolean} True if driver is offline
 */
export const isDriverOffline = (status) => {
  return status === DRIVER_STATUS.OFFLINE;
};

/**
 * Check if driver is online
 * @param {string} status - Driver status
 * @returns {boolean} True if driver is online
 */
export const isDriverOnline = (status) => {
  return status === DRIVER_STATUS.ONLINE;
};

/**
 * Check if driver is busy
 * @param {string} status - Driver status
 * @returns {boolean} True if driver is busy
 */
export const isDriverBusy = (status) => {
  return status === DRIVER_STATUS.BUSY;
};

/**
 * Check if driver is unavailable
 * @param {string} status - Driver status
 * @returns {boolean} True if driver is unavailable
 */
export const isDriverUnavailable = (status) => {
  return status === DRIVER_STATUS.UNAVAILABLE;
};

/**
 * Check if driver is available for orders
 * @param {string} status - Driver status
 * @returns {boolean} True if driver is available
 */
export const isDriverAvailable = (status) => {
  return status === DRIVER_STATUS.ONLINE;
};

/**
 * Check if driver can accept new orders
 * @param {string} status - Driver status
 * @returns {boolean} True if driver can accept orders
 */
export const canDriverAcceptOrders = (status) => {
  return status === DRIVER_STATUS.ONLINE;
};

/**
 * Get user-friendly driver status description
 * @param {string} status - Driver status
 * @returns {string} Human-readable description
 */
export const getDriverStatusDescription = (status) => {
  const descriptions = {
    [DRIVER_STATUS.OFFLINE]: 'Driver is offline',
    [DRIVER_STATUS.ONLINE]: 'Driver is online and available',
    [DRIVER_STATUS.BUSY]: 'Driver is currently busy',
    [DRIVER_STATUS.UNAVAILABLE]: 'Driver is temporarily unavailable',
  };
  
  return descriptions[status] || 'Unknown status';
};

/**
 * Get driver status color for UI
 * @param {string} status - Driver status
 * @returns {string} Color name or hex code
 */
export const getDriverStatusColor = (status) => {
  const colors = {
    [DRIVER_STATUS.OFFLINE]: 'gray',
    [DRIVER_STATUS.ONLINE]: 'green',
    [DRIVER_STATUS.BUSY]: 'orange',
    [DRIVER_STATUS.UNAVAILABLE]: 'red',
  };
  
  return colors[status] || 'gray';
};

/**
 * Get next available driver status transitions
 * @param {string} currentStatus - Current driver status
 * @returns {Array} Array of possible next statuses
 */
export const getDriverStatusTransitions = (currentStatus) => {
  const transitions = {
    [DRIVER_STATUS.OFFLINE]: [DRIVER_STATUS.ONLINE, DRIVER_STATUS.UNAVAILABLE],
    [DRIVER_STATUS.ONLINE]: [DRIVER_STATUS.OFFLINE, DRIVER_STATUS.BUSY, DRIVER_STATUS.UNAVAILABLE],
    [DRIVER_STATUS.BUSY]: [DRIVER_STATUS.ONLINE, DRIVER_STATUS.OFFLINE, DRIVER_STATUS.UNAVAILABLE],
    [DRIVER_STATUS.UNAVAILABLE]: [DRIVER_STATUS.OFFLINE, DRIVER_STATUS.ONLINE],
  };
  
  return transitions[currentStatus] || [];
};

/**
 * Get driver status icon for UI
 * @param {string} status - Driver status
 * @returns {string} Icon name or identifier
 */
export const getDriverStatusIcon = (status) => {
  const icons = {
    [DRIVER_STATUS.OFFLINE]: 'offline',
    [DRIVER_STATUS.ONLINE]: 'online',
    [DRIVER_STATUS.BUSY]: 'busy',
    [DRIVER_STATUS.UNAVAILABLE]: 'unavailable',
  };
  
  return icons[status] || 'unknown';
};