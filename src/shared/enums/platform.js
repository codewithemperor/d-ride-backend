/**
 * Platform Enum
 * Represents the different platforms/devices that can receive notifications
 */

export const PLATFORM = {
  /** iOS platform */
  IOS: 'IOS',
  
  /** Android platform */
  ANDROID: 'ANDROID',
  
  /** Web platform */
  WEB: 'WEB',
};

/**
 * Check if platform is iOS
 * @param {string} platform - Platform type
 * @returns {boolean} True if iOS
 */
export const isIOS = (platform) => {
  return platform === PLATFORM.IOS;
};

/**
 * Check if platform is Android
 * @param {string} platform - Platform type
 * @returns {boolean} True if Android
 */
export const isAndroid = (platform) => {
  return platform === PLATFORM.ANDROID;
};

/**
 * Check if platform is Web
 * @param {string} platform - Platform type
 * @returns {boolean} True if Web
 */
export const isWeb = (platform) => {
  return platform === PLATFORM.WEB;
};

/**
 * Check if platform is mobile
 * @param {string} platform - Platform type
 * @returns {boolean} True if mobile (iOS or Android)
 */
export const isMobile = (platform) => {
  return platform === PLATFORM.IOS || platform === PLATFORM.ANDROID;
};

/**
 * Get user-friendly platform description
 * @param {string} platform - Platform type
 * @returns {string} Human-readable description
 */
export const getPlatformDescription = (platform) => {
  const descriptions = {
    [PLATFORM.IOS]: 'iOS',
    [PLATFORM.ANDROID]: 'Android',
    [PLATFORM.WEB]: 'Web',
  };
  
  return descriptions[platform] || 'Unknown platform';
};

/**
 * Get platform-specific notification settings
 * @param {string} platform - Platform type
 * @returns {Object} Platform-specific settings
 */
export const getPlatformSettings = (platform) => {
  const settings = {
    [PLATFORM.IOS]: {
      badge: true,
      sound: true,
      contentAvailable: true,
      priority: 'high',
    },
    [PLATFORM.ANDROID]: {
      badge: true,
      sound: true,
      priority: 'high',
      notification: {
        sound: 'default',
        priority: 'high',
      },
    },
    [PLATFORM.WEB]: {
      badge: false,
      sound: true,
      icon: '/favicon.ico',
    },
  };
  
  return settings[platform] || {};
};

/**
 * Get platform icon
 * @param {string} platform - Platform type
 * @returns {string} Icon name or identifier
 */
export const getPlatformIcon = (platform) => {
  const icons = {
    [PLATFORM.IOS]: 'apple',
    [PLATFORM.ANDROID]: 'android',
    [PLATFORM.WEB]: 'globe',
  };
  
  return icons[platform] || 'device';
};