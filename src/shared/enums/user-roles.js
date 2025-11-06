/**
 * User Roles Enum
 * Represents the different types of users in the system
 */

export const USER_ROLES = {
  /** Driver role - can accept and complete deliveries */
  DRIVER: 'DRIVER',
  
  /** Customer role - can create and manage delivery orders */
  USER: 'USER',
  
  /** Admin role - can manage the entire system */
  ADMIN: 'ADMIN',
};

/**
 * Check if user is a driver
 * @param {string} role - User role
 * @returns {boolean} True if user is a driver
 */
export const isDriver = (role) => {
  return role === USER_ROLES.DRIVER;
};

/**
 * Check if user is a customer
 * @param {string} role - User role
 * @returns {boolean} True if user is a customer
 */
export const isUser = (role) => {
  return role === USER_ROLES.USER;
};

/**
 * Check if user is an admin
 * @param {string} role - User role
 * @returns {boolean} True if user is an admin
 */
export const isAdmin = (role) => {
  return role === USER_ROLES.ADMIN;
};

/**
 * Check if user has admin privileges
 * @param {string} role - User role
 * @returns {boolean} True if user has admin privileges
 */
export const hasAdminPrivileges = (role) => {
  return role === USER_ROLES.ADMIN;
};

/**
 * Check if user can create orders
 * @param {string} role - User role
 * @returns {boolean} True if user can create orders
 */
export const canCreateOrders = (role) => {
  return role === USER_ROLES.USER || role === USER_ROLES.ADMIN;
};

/**
 * Check if user can accept orders
 * @param {string} role - User role
 * @returns {boolean} True if user can accept orders
 */
export const canAcceptOrders = (role) => {
  return role === USER_ROLES.DRIVER;
};

/**
 * Get user-friendly role description
 * @param {string} role - User role
 * @returns {string} Human-readable description
 */
export const getRoleDescription = (role) => {
  const descriptions = {
    [USER_ROLES.DRIVER]: 'Driver',
    [USER_ROLES.USER]: 'Customer',
    [USER_ROLES.ADMIN]: 'Administrator',
  };
  
  return descriptions[role] || 'Unknown role';
};

/**
 * Get role permissions
 * @param {string} role - User role
 * @returns {Object} Object containing role permissions
 */
export const getRolePermissions = (role) => {
  const permissions = {
    [USER_ROLES.DRIVER]: {
      canAcceptOrders: true,
      canUpdateLocation: true,
      canViewOrders: true,
      canManageProfile: true,
      canCreateDisputes: true,
    },
    [USER_ROLES.USER]: {
      canCreateOrders: true,
      canViewOrders: true,
      canManageProfile: true,
      canCreateDisputes: true,
      canSaveAddresses: true,
    },
    [USER_ROLES.ADMIN]: {
      canManageUsers: true,
      canManageDrivers: true,
      canManageOrders: true,
      canViewAnalytics: true,
      canManageSystem: true,
      canResolveDisputes: true,
    },
  };
  
  return permissions[role] || {};
};