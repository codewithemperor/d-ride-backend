/**
 * Geospatial utility functions for location calculations
 */

const EARTH_RADIUS_KM = 6371; // Earth's radius in kilometers

/**
 * Calculate distance between two coordinates using Haversine formula
 * @param {Object} coord1 - First coordinate {lat, lng}
 * @param {Object} coord2 - Second coordinate {lat, lng}
 * @returns {number} Distance in kilometers
 */
export const calculateDistance = (coord1, coord2) => {
  try {
    const { lat: lat1, lng: lng1 } = coord1;
    const { lat: lat2, lng: lng2 } = coord2;

    // Convert latitude and longitude from degrees to radians
    const lat1Rad = (lat1 * Math.PI) / 180;
    const lat2Rad = (lat2 * Math.PI) / 180;
    const deltaLatRad = ((lat2 - lat1) * Math.PI) / 180;
    const deltaLngRad = ((lng2 - lng1) * Math.PI) / 180;

    // Haversine formula
    const a =
      Math.sin(deltaLatRad / 2) * Math.sin(deltaLatRad / 2) +
      Math.cos(lat1Rad) *
        Math.cos(lat2Rad) *
        Math.sin(deltaLngRad / 2) *
        Math.sin(deltaLngRad / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = EARTH_RADIUS_KM * c;

    return Math.round(distance * 100) / 100; // Round to 2 decimal places
  } catch (error) {
    throw new Error('Distance calculation failed');
  }
};

/**
 * Check if a target coordinate is within a given radius from center
 * @param {Object} centerCoord - Center coordinate {lat, lng}
 * @param {Object} targetCoord - Target coordinate {lat, lng}
 * @param {number} radiusKm - Radius in kilometers
 * @returns {boolean} True if target is within radius
 */
export const isWithinRadius = (centerCoord, targetCoord, radiusKm) => {
  try {
    const distance = calculateDistance(centerCoord, targetCoord);
    return distance <= radiusKm;
  } catch (error) {
    throw new Error('Radius check failed');
  }
};

/**
 * Calculate estimated time of arrival
 * @param {Object} currentCoord - Current location {lat, lng}
 * @param {Object} destinationCoord - Destination {lat, lng}
 * @param {number} averageSpeedKmh - Average speed in km/h (default: 40)
 * @returns {number} ETA in minutes
 */
export const calculateETA = (currentCoord, destinationCoord, averageSpeedKmh = 40) => {
  try {
    const distance = calculateDistance(currentCoord, destinationCoord);
    const timeHours = distance / averageSpeedKmh;
    const timeMinutes = Math.round(timeHours * 60);
    
    return Math.max(1, timeMinutes); // Minimum 1 minute
  } catch (error) {
    throw new Error('ETA calculation failed');
  }
};

/**
 * Generate bounding box coordinates for database queries
 * @param {Object} centerCoord - Center coordinate {lat, lng}
 * @param {number} radiusKm - Search radius in kilometers
 * @returns {Object} Bounding box coordinates
 */
export const findNearbyCoordinates = (centerCoord, radiusKm) => {
  try {
    const { lat, lng } = centerCoord;
    
    // Calculate the change in latitude and longitude for the given radius
    const deltaLat = (radiusKm / EARTH_RADIUS_KM) * (180 / Math.PI);
    const deltaLng = (radiusKm / (EARTH_RADIUS_KM * Math.cos((lat * Math.PI) / 180))) * (180 / Math.PI);
    
    return {
      minLat: lat - deltaLat,
      maxLat: lat + deltaLat,
      minLng: lng - deltaLng,
      maxLng: lng + deltaLng,
    };
  } catch (error) {
    throw new Error('Bounding box calculation failed');
  }
};

/**
 * Calculate bearing between two coordinates
 * @param {Object} coord1 - First coordinate {lat, lng}
 * @param {Object} coord2 - Second coordinate {lat, lng}
 * @returns {number} Bearing in degrees (0-360)
 */
export const calculateBearing = (coord1, coord2) => {
  try {
    const { lat: lat1, lng: lng1 } = coord1;
    const { lat: lat2, lng: lng2 } = coord2;

    const lat1Rad = (lat1 * Math.PI) / 180;
    const lat2Rad = (lat2 * Math.PI) / 180;
    const deltaLngRad = ((lng2 - lng1) * Math.PI) / 180;

    const y = Math.sin(deltaLngRad) * Math.cos(lat2Rad);
    const x =
      Math.cos(lat1Rad) * Math.sin(lat2Rad) -
      Math.sin(lat1Rad) * Math.cos(lat2Rad) * Math.cos(deltaLngRad);

    let bearing = Math.atan2(y, x);
    bearing = (bearing * 180) / Math.PI;
    bearing = (bearing + 360) % 360;

    return Math.round(bearing);
  } catch (error) {
    throw new Error('Bearing calculation failed');
  }
};

/**
 * Calculate midpoint between two coordinates
 * @param {Object} coord1 - First coordinate {lat, lng}
 * @param {Object} coord2 - Second coordinate {lat, lng}
 * @returns {Object} Midpoint coordinate {lat, lng}
 */
export const calculateMidpoint = (coord1, coord2) => {
  try {
    const { lat: lat1, lng: lng1 } = coord1;
    const { lat: lat2, lng: lng2 } = coord2;

    const lat1Rad = (lat1 * Math.PI) / 180;
    const lat2Rad = (lat2 * Math.PI) / 180;
    const deltaLngRad = ((lng2 - lng1) * Math.PI) / 180;

    const bx = Math.cos(lat2Rad) * Math.cos(deltaLngRad);
    const by = Math.cos(lat2Rad) * Math.sin(deltaLngRad);

    const lat3Rad = Math.atan2(
      Math.sin(lat1Rad) + Math.sin(lat2Rad),
      Math.sqrt((Math.cos(lat1Rad) + bx) * (Math.cos(lat1Rad) + bx) + by * by)
    );
    const lng3Rad = lng1Rad + Math.atan2(by, Math.cos(lat1Rad) + bx);

    return {
      lat: (lat3Rad * 180) / Math.PI,
      lng: (lng3Rad * 180) / Math.PI,
    };
  } catch (error) {
    throw new Error('Midpoint calculation failed');
  }
};

/**
 * Convert coordinates to string format
 * @param {Object} coord - Coordinate {lat, lng}
 * @returns {string} Formatted coordinate string
 */
export const formatCoordinates = (coord) => {
  try {
    const { lat, lng } = coord;
    return `${lat.toFixed(6)},${lng.toFixed(6)}`;
  } catch (error) {
    throw new Error('Coordinate formatting failed');
  }
};

/**
 * Parse coordinate string to object
 * @param {string} coordString - Coordinate string "lat,lng"
 * @returns {Object} Coordinate object {lat, lng}
 */
export const parseCoordinates = (coordString) => {
  try {
    const [lat, lng] = coordString.split(',').map(coord => parseFloat(coord.trim()));
    
    if (isNaN(lat) || isNaN(lng)) {
      throw new Error('Invalid coordinate format');
    }
    
    return { lat, lng };
  } catch (error) {
    throw new Error('Coordinate parsing failed');
  }
};

/**
 * Validate coordinate object
 * @param {Object} coord - Coordinate to validate {lat, lng}
 * @returns {boolean} True if valid
 */
export const validateCoordinates = (coord) => {
  try {
    const { lat, lng } = coord;
    
    return (
      typeof lat === 'number' &&
      typeof lng === 'number' &&
      lat >= -90 &&
      lat <= 90 &&
      lng >= -180 &&
      lng <= 180
    );
  } catch (error) {
    return false;
  }
};