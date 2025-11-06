/**
 * KYC Status Enum
 * Represents the verification status of Know Your Customer documents
 */

export const KYC_STATUS = {
  /** KYC documents are pending review */
  PENDING: 'PENDING',
  
  /** KYC documents have been verified and approved */
  VERIFIED: 'VERIFIED',
  
  /** KYC documents have been rejected */
  REJECTED: 'REJECTED',
};

/**
 * Check if KYC status is pending
 * @param {string} status - KYC status
 * @returns {boolean} True if KYC is pending
 */
export const isKycPending = (status) => {
  return status === KYC_STATUS.PENDING;
};

/**
 * Check if KYC status is verified
 * @param {string} status - KYC status
 * @returns {boolean} True if KYC is verified
 */
export const isKycVerified = (status) => {
  return status === KYC_STATUS.VERIFIED;
};

/**
 * Check if KYC status is rejected
 * @param {string} status - KYC status
 * @returns {boolean} True if KYC is rejected
 */
export const isKycRejected = (status) => {
  return status === KYC_STATUS.REJECTED;
};

/**
 * Check if driver can operate based on KYC status
 * @param {string} status - KYC status
 * @returns {boolean} True if driver can operate
 */
export const canDriverOperate = (status) => {
  return status === KYC_STATUS.VERIFIED;
};

/**
 * Get user-friendly KYC status description
 * @param {string} status - KYC status
 * @returns {string} Human-readable description
 */
export const getKycStatusDescription = (status) => {
  const descriptions = {
    [KYC_STATUS.PENDING]: 'KYC documents are under review',
    [KYC_STATUS.VERIFIED]: 'KYC documents verified and approved',
    [KYC_STATUS.REJECTED]: 'KYC documents rejected',
  };
  
  return descriptions[status] || 'Unknown KYC status';
};

/**
 * Get KYC status color for UI
 * @param {string} status - KYC status
 * @returns {string} Color name or hex code
 */
export const getKycStatusColor = (status) => {
  const colors = {
    [KYC_STATUS.PENDING]: 'orange',
    [KYC_STATUS.VERIFIED]: 'green',
    [KYC_STATUS.REJECTED]: 'red',
  };
  
  return colors[status] || 'gray';
};

/**
 * Get next available KYC status transitions
 * @param {string} currentStatus - Current KYC status
 * @returns {Array} Array of possible next statuses
 */
export const getKycStatusTransitions = (currentStatus) => {
  const transitions = {
    [KYC_STATUS.PENDING]: [KYC_STATUS.VERIFIED, KYC_STATUS.REJECTED],
    [KYC_STATUS.VERIFIED]: [], // Terminal state
    [KYC_STATUS.REJECTED]: [KYC_STATUS.PENDING], // Can resubmit
  };
  
  return transitions[currentStatus] || [];
};