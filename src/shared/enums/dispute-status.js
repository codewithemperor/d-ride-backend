/**
 * Dispute Status Enum
 * Represents the various states of dispute resolution
 */

export const DISPUTE_STATUS = {
  /** Dispute has been opened and is awaiting review */
  OPEN: 'OPEN',
  
  /** Dispute is being investigated */
  IN_PROGRESS: 'IN_PROGRESS',
  
  /** Dispute has been resolved */
  RESOLVED: 'RESOLVED',
  
  /** Dispute has been closed */
  CLOSED: 'CLOSED',
};

/**
 * Check if dispute status is open
 * @param {string} status - Dispute status
 * @returns {boolean} True if dispute is open
 */
export const isDisputeOpen = (status) => {
  return status === DISPUTE_STATUS.OPEN;
};

/**
 * Check if dispute status is in progress
 * @param {string} status - Dispute status
 * @returns {boolean} True if dispute is in progress
 */
export const isDisputeInProgress = (status) => {
  return status === DISPUTE_STATUS.IN_PROGRESS;
};

/**
 * Check if dispute status is resolved
 * @param {string} status - Dispute status
 * @returns {boolean} True if dispute is resolved
 */
export const isDisputeResolved = (status) => {
  return status === DISPUTE_STATUS.RESOLVED;
};

/**
 * Check if dispute status is closed
 * @param {string} status - Dispute status
 * @returns {boolean} True if dispute is closed
 */
export const isDisputeClosed = (status) => {
  return status === DISPUTE_STATUS.CLOSED;
};

/**
 * Check if dispute is active (not resolved or closed)
 * @param {string} status - Dispute status
 * @returns {boolean} True if dispute is active
 */
export const isDisputeActive = (status) => {
  const activeStatuses = [DISPUTE_STATUS.OPEN, DISPUTE_STATUS.IN_PROGRESS];
  return activeStatuses.includes(status);
};

/**
 * Check if dispute is completed (resolved or closed)
 * @param {string} status - Dispute status
 * @returns {boolean} True if dispute is completed
 */
export const isDisputeCompleted = (status) => {
  const completedStatuses = [DISPUTE_STATUS.RESOLVED, DISPUTE_STATUS.CLOSED];
  return completedStatuses.includes(status);
};

/**
 * Get user-friendly dispute status description
 * @param {string} status - Dispute status
 * @returns {string} Human-readable description
 */
export const getDisputeStatusDescription = (status) => {
  const descriptions = {
    [DISPUTE_STATUS.OPEN]: 'Dispute opened and awaiting review',
    [DISPUTE_STATUS.IN_PROGRESS]: 'Dispute under investigation',
    [DISPUTE_STATUS.RESOLVED]: 'Dispute has been resolved',
    [DISPUTE_STATUS.CLOSED]: 'Dispute has been closed',
  };
  
  return descriptions[status] || 'Unknown dispute status';
};

/**
 * Get dispute status color for UI
 * @param {string} status - Dispute status
 * @returns {string} Color name or hex code
 */
export const getDisputeStatusColor = (status) => {
  const colors = {
    [DISPUTE_STATUS.OPEN]: 'orange',
    [DISPUTE_STATUS.IN_PROGRESS]: 'blue',
    [DISPUTE_STATUS.RESOLVED]: 'green',
    [DISPUTE_STATUS.CLOSED]: 'gray',
  };
  
  return colors[status] || 'gray';
};

/**
 * Get next available dispute status transitions
 * @param {string} currentStatus - Current dispute status
 * @returns {Array} Array of possible next statuses
 */
export const getDisputeStatusTransitions = (currentStatus) => {
  const transitions = {
    [DISPUTE_STATUS.OPEN]: [DISPUTE_STATUS.IN_PROGRESS, DISPUTE_STATUS.RESOLVED, DISPUTE_STATUS.CLOSED],
    [DISPUTE_STATUS.IN_PROGRESS]: [DISPUTE_STATUS.RESOLVED, DISPUTE_STATUS.CLOSED],
    [DISPUTE_STATUS.RESOLVED]: [DISPUTE_STATUS.CLOSED],
    [DISPUTE_STATUS.CLOSED]: [], // Terminal state
  };
  
  return transitions[currentStatus] || [];
};

/**
 * Check if dispute can be edited
 * @param {string} status - Dispute status
 * @returns {boolean} True if dispute can be edited
 */
export const canEditDispute = (status) => {
  return status === DISPUTE_STATUS.OPEN;
};

/**
 * Check if dispute can be resolved
 * @param {string} status - Dispute status
 * @returns {boolean} True if dispute can be resolved
 */
export const canResolveDispute = (status) => {
  const resolvableStatuses = [DISPUTE_STATUS.OPEN, DISPUTE_STATUS.IN_PROGRESS];
  return resolvableStatuses.includes(status);
};