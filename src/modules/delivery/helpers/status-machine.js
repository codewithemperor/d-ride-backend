import { ORDER_STATUS } from '../../../shared/enums/index.js';

/**
 * Valid order status transitions
 * Maps current status to array of allowed next statuses
 */
const validTransitions = {
  [ORDER_STATUS.PENDING]: [ORDER_STATUS.SEARCHING, ORDER_STATUS.CANCELLED_BY_USER],
  [ORDER_STATUS.SEARCHING]: [ORDER_STATUS.ACCEPTED, ORDER_STATUS.CANCELLED_BY_USER, ORDER_STATUS.DISPUTED],
  [ORDER_STATUS.OFFERED]: [ORDER_STATUS.ACCEPTED, ORDER_STATUS.REJECTED_BY_DRIVER, ORDER_STATUS.CANCELLED_BY_USER],
  [ORDER_STATUS.ACCEPTED]: [ORDER_STATUS.DRIVER_EN_ROUTE_TO_PICKUP, ORDER_STATUS.CANCELLED_BY_DRIVER],
  [ORDER_STATUS.REJECTED_BY_DRIVER]: [ORDER_STATUS.SEARCHING, ORDER_STATUS.CANCELLED_BY_USER],
  [ORDER_STATUS.DRIVER_EN_ROUTE_TO_PICKUP]: [ORDER_STATUS.ARRIVED_AT_PICKUP, ORDER_STATUS.CANCELLED_BY_DRIVER],
  [ORDER_STATUS.ARRIVED_AT_PICKUP]: [ORDER_STATUS.PACKAGE_PICKED_UP],
  [ORDER_STATUS.PACKAGE_PICKED_UP]: [ORDER_STATUS.IN_TRANSIT],
  [ORDER_STATUS.IN_TRANSIT]: [ORDER_STATUS.ARRIVED_AT_DROPOFF],
  [ORDER_STATUS.ARRIVED_AT_DROPOFF]: [ORDER_STATUS.DELIVERED],
  [ORDER_STATUS.DELIVERED]: [ORDER_STATUS.COMPLETED],
  [ORDER_STATUS.COMPLETED]: [], // Terminal state
  [ORDER_STATUS.CANCELLED_BY_USER]: [], // Terminal state
  [ORDER_STATUS.CANCELLED_BY_DRIVER]: [], // Terminal state
  [ORDER_STATUS.CANCELLED_BY_SYSTEM]: [], // Terminal state
  [ORDER_STATUS.DISPUTED]: [ORDER_STATUS.RESOLVED, ORDER_STATUS.CANCELLED_BY_SYSTEM], // Note: RESOLVED not in our enum yet
  [ORDER_STATUS.FAILED]: [], // Terminal state
};

/**
 * Check if a status transition is valid
 * @param {string} currentStatus - Current order status
 * @param {string} newStatus - New status to transition to
 * @returns {boolean} True if transition is valid
 */
export const canTransition = (currentStatus, newStatus) => {
  if (!validTransitions[currentStatus]) {
    return false;
  }

  return validTransitions[currentStatus].includes(newStatus);
};

/**
 * Get allowed transitions for a given status
 * @param {string} currentStatus - Current order status
 * @returns {Array<string>} Array of allowed next statuses
 */
export const getAllowedTransitions = (currentStatus) => {
  return validTransitions[currentStatus] || [];
};

/**
 * Check if status is a terminal state (no further transitions allowed)
 * @param {string} status - Order status
 * @returns {boolean} True if terminal state
 */
export const isTerminalStatus = (status) => {
  const terminalStatuses = [
    ORDER_STATUS.COMPLETED,
    ORDER_STATUS.CANCELLED_BY_USER,
    ORDER_STATUS.CANCELLED_BY_DRIVER,
    ORDER_STATUS.CANCELLED_BY_SYSTEM,
    ORDER_STATUS.FAILED,
  ];

  return terminalStatuses.includes(status);
};

/**
 * Check if status is active (order in progress)
 * @param {string} status - Order status
 * @returns {boolean} True if active status
 */
export const isActiveStatus = (status) => {
  const activeStatuses = [
    ORDER_STATUS.ACCEPTED,
    ORDER_STATUS.DRIVER_EN_ROUTE_TO_PICKUP,
    ORDER_STATUS.ARRIVED_AT_PICKUP,
    ORDER_STATUS.PACKAGE_PICKED_UP,
    ORDER_STATUS.IN_TRANSIT,
    ORDER_STATUS.ARRIVED_AT_DROPOFF,
    ORDER_STATUS.DELIVERED,
  ];

  return activeStatuses.includes(status);
};

/**
 * Check if status is pending (awaiting action)
 * @param {string} status - Order status
 * @returns {boolean} True if pending status
 */
export const isPendingStatus = (status) => {
  const pendingStatuses = [
    ORDER_STATUS.PENDING,
    ORDER_STATUS.SEARCHING,
    ORDER_STATUS.OFFERED,
  ];

  return pendingStatuses.includes(status);
};

/**
 * Check if status is cancelled
 * @param {string} status - Order status
 * @returns {boolean} True if cancelled status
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
 * Get status category for grouping and analytics
 * @param {string} status - Order status
 * @returns {string} Status category
 */
export const getStatusCategory = (status) => {
  const categories = {
    [ORDER_STATUS.PENDING]: 'pending',
    [ORDER_STATUS.SEARCHING]: 'pending',
    [ORDER_STATUS.OFFERED]: 'pending',
    [ORDER_STATUS.ACCEPTED]: 'active',
    [ORDER_STATUS.REJECTED_BY_DRIVER]: 'cancelled',
    [ORDER_STATUS.DRIVER_EN_ROUTE_TO_PICKUP]: 'active',
    [ORDER_STATUS.ARRIVED_AT_PICKUP]: 'active',
    [ORDER_STATUS.PACKAGE_PICKED_UP]: 'active',
    [ORDER_STATUS.IN_TRANSIT]: 'active',
    [ORDER_STATUS.ARRIVED_AT_DROPOFF]: 'active',
    [ORDER_STATUS.DELIVERED]: 'active',
    [ORDER_STATUS.COMPLETED]: 'completed',
    [ORDER_STATUS.CANCELLED_BY_USER]: 'cancelled',
    [ORDER_STATUS.CANCELLED_BY_DRIVER]: 'cancelled',
    [ORDER_STATUS.CANCELLED_BY_SYSTEM]: 'cancelled',
    [ORDER_STATUS.DISPUTED]: 'disputed',
    [ORDER_STATUS.FAILED]: 'failed',
  };

  return categories[status] || 'unknown';
};