/**
 * Date manipulation utility functions
 */

/**
 * Check if a date is today
 * @param {Date|string} date - Date to check
 * @returns {boolean} True if date is today
 */
export const isToday = (date) => {
  try {
    const inputDate = new Date(date);
    const today = new Date();
    
    return (
      inputDate.getDate() === today.getDate() &&
      inputDate.getMonth() === today.getMonth() &&
      inputDate.getFullYear() === today.getFullYear()
    );
  } catch (error) {
    throw new Error('Date comparison failed');
  }
};

/**
 * Get start of day timestamp
 * @param {Date|string} date - Date to get start of day
 * @returns {Date} Start of day
 */
export const getStartOfDay = (date = new Date()) => {
  try {
    const inputDate = new Date(date);
    return new Date(
      inputDate.getFullYear(),
      inputDate.getMonth(),
      inputDate.getDate(),
      0,
      0,
      0,
      0
    );
  } catch (error) {
    throw new Error('Start of day calculation failed');
  }
};

/**
 * Get end of day timestamp
 * @param {Date|string} date - Date to get end of day
 * @returns {Date} End of day
 */
export const getEndOfDay = (date = new Date()) => {
  try {
    const inputDate = new Date(date);
    return new Date(
      inputDate.getFullYear(),
      inputDate.getMonth(),
      inputDate.getDate(),
      23,
      59,
      59,
      999
    );
  } catch (error) {
    throw new Error('End of day calculation failed');
  }
};

/**
 * Add hours to a date
 * @param {Date|string} date - Original date
 * @param {number} hours - Hours to add (can be negative)
 * @returns {Date} New date with hours added
 */
export const addHours = (date, hours) => {
  try {
    const inputDate = new Date(date);
    const result = new Date(inputDate.getTime() + hours * 60 * 60 * 1000);
    return result;
  } catch (error) {
    throw new Error('Hours addition failed');
  }
};

/**
 * Add days to a date
 * @param {Date|string} date - Original date
 * @param {number} days - Days to add (can be negative)
 * @returns {Date} New date with days added
 */
export const addDays = (date, days) => {
  try {
    const inputDate = new Date(date);
    const result = new Date(inputDate.getTime() + days * 24 * 60 * 60 * 1000);
    return result;
  } catch (error) {
    throw new Error('Days addition failed');
  }
};

/**
 * Add minutes to a date
 * @param {Date|string} date - Original date
 * @param {number} minutes - Minutes to add (can be negative)
 * @returns {Date} New date with minutes added
 */
export const addMinutes = (date, minutes) => {
  try {
    const inputDate = new Date(date);
    const result = new Date(inputDate.getTime() + minutes * 60 * 1000);
    return result;
  } catch (error) {
    throw new Error('Minutes addition failed');
  }
};

/**
 * Format timestamp to ISO 8601 string
 * @param {Date|string} date - Date to format
 * @returns {string} ISO 8601 formatted string
 */
export const formatTimestamp = (date) => {
  try {
    const inputDate = new Date(date);
    return inputDate.toISOString();
  } catch (error) {
    throw new Error('Timestamp formatting failed');
  }
};

/**
 * Format date to human-readable string
 * @param {Date|string} date - Date to format
 * @param {string} locale - Locale string (default: 'en-US')
 * @returns {string} Formatted date string
 */
export const formatDate = (date, locale = 'en-US') => {
  try {
    const inputDate = new Date(date);
    return inputDate.toLocaleDateString(locale, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch (error) {
    throw new Error('Date formatting failed');
  }
};

/**
 * Format time to human-readable string
 * @param {Date|string} date - Date to format
 * @param {string} locale - Locale string (default: 'en-US')
 * @returns {string} Formatted time string
 */
export const formatTime = (date, locale = 'en-US') => {
  try {
    const inputDate = new Date(date);
    return inputDate.toLocaleTimeString(locale, {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  } catch (error) {
    throw new Error('Time formatting failed');
  }
};

/**
 * Format date and time to human-readable string
 * @param {Date|string} date - Date to format
 * @param {string} locale - Locale string (default: 'en-US')
 * @returns {string} Formatted date and time string
 */
export const formatDateTime = (date, locale = 'en-US') => {
  try {
    const inputDate = new Date(date);
    return inputDate.toLocaleString(locale, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch (error) {
    throw new Error('Date-time formatting failed');
  }
};

/**
 * Get relative time from now (e.g., "2 hours ago")
 * @param {Date|string} date - Date to compare
 * @returns {string} Relative time string
 */
export const getRelativeTime = (date) => {
  try {
    const inputDate = new Date(date);
    const now = new Date();
    const diffMs = now - inputDate;
    const diffSeconds = Math.floor(diffMs / 1000);
    const diffMinutes = Math.floor(diffSeconds / 60);
    const diffHours = Math.floor(diffMinutes / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffSeconds < 60) {
      return diffSeconds <= 1 ? 'just now' : `${diffSeconds} seconds ago`;
    } else if (diffMinutes < 60) {
      return diffMinutes === 1 ? '1 minute ago' : `${diffMinutes} minutes ago`;
    } else if (diffHours < 24) {
      return diffHours === 1 ? '1 hour ago' : `${diffHours} hours ago`;
    } else if (diffDays < 7) {
      return diffDays === 1 ? '1 day ago' : `${diffDays} days ago`;
    } else {
      return formatDate(inputDate);
    }
  } catch (error) {
    throw new Error('Relative time calculation failed');
  }
};

/**
 * Get time difference between two dates
 * @param {Date|string} date1 - First date
 * @param {Date|string} date2 - Second date
 * @returns {Object} Time difference object
 */
export const getTimeDifference = (date1, date2) => {
  try {
    const d1 = new Date(date1);
    const d2 = new Date(date2);
    const diffMs = Math.abs(d2 - d1);
    
    return {
      milliseconds: diffMs,
      seconds: Math.floor(diffMs / 1000),
      minutes: Math.floor(diffMs / (1000 * 60)),
      hours: Math.floor(diffMs / (1000 * 60 * 60)),
      days: Math.floor(diffMs / (1000 * 60 * 60 * 24)),
    };
  } catch (error) {
    throw new Error('Time difference calculation failed');
  }
};

/**
 * Check if a date is in the past
 * @param {Date|string} date - Date to check
 * @returns {boolean} True if date is in the past
 */
export const isPast = (date) => {
  try {
    const inputDate = new Date(date);
    const now = new Date();
    return inputDate < now;
  } catch (error) {
    throw new Error('Past date check failed');
  }
};

/**
 * Check if a date is in the future
 * @param {Date|string} date - Date to check
 * @returns {boolean} True if date is in the future
 */
export const isFuture = (date) => {
  try {
    const inputDate = new Date(date);
    const now = new Date();
    return inputDate > now;
  } catch (error) {
    throw new Error('Future date check failed');
  }
};

/**
 * Get age from birth date
 * @param {Date|string} birthDate - Birth date
 * @returns {number} Age in years
 */
export const getAge = (birthDate) => {
  try {
    const birth = new Date(birthDate);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    
    return age;
  } catch (error) {
    throw new Error('Age calculation failed');
  }
};