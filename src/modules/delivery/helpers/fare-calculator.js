import { calculateDistance, calculateETA } from '../../../shared/utils/geospatial.js';
import { FARE_CONSTANTS } from '../../../config/constants.js';

/**
 * Calculate delivery fare based on distance and package details
 * @param {Object} pickupCoords - Pickup coordinates {lat, lng}
 * @param {Object} dropoffCoords - Dropoff coordinates {lat, lng}
 * @param {Object} packageDetails - Package details (optional)
 * @returns {Object} Fare calculation result
 */
export const calculateFare = (pickupCoords, dropoffCoords, packageDetails = {}) => {
  try {
    // Calculate distance in kilometers
    const distance = calculateDistance(pickupCoords, dropoffCoords);

    // Get fare constants
    const { BASE_FARE, PER_KM_RATE, SURGE_MULTIPLIER, MINIMUM_FARE } = FARE_CONSTANTS;

    // Calculate base fare
    let fare = BASE_FARE + (distance * PER_KM_RATE * SURGE_MULTIPLIER);

    // Apply package surcharges
    if (packageDetails.weight && packageDetails.weight > 10) {
      fare += (packageDetails.weight - 10) * 50; // Extra 50 Naira per kg over 10kg
    }

    if (packageDetails.isFragile) {
      fare += 200; // Extra 200 Naira for fragile items
    }

    // Apply minimum fare
    fare = Math.max(fare, MINIMUM_FARE);

    // Calculate estimated duration
    const estimatedDuration = calculateETA(pickupCoords, dropoffCoords);

    return {
      estimatedFare: Math.round(fare * 100) / 100, // Round to 2 decimal places
      distance: Math.round(distance * 100) / 100, // Round to 2 decimal places
      estimatedDuration,
      breakdown: {
        baseFare: BASE_FARE,
        distanceCharge: Math.round((distance * PER_KM_RATE * SURGE_MULTIPLIER) * 100) / 100,
        packageSurcharge: fare - (BASE_FARE + (distance * PER_KM_RATE * SURGE_MULTIPLIER)),
        surgeMultiplier: SURGE_MULTIPLIER,
      },
    };
  } catch (error) {
    throw new Error('Fare calculation failed');
  }
};

/**
 * Calculate surge multiplier based on demand and time
 * @param {Object} options - Options for surge calculation
 * @returns {number} Surge multiplier
 */
export const calculateSurgeMultiplier = (options = {}) => {
  const { hour, dayOfWeek, demandLevel = 'normal' } = options;

  let surgeMultiplier = 1.0;

  // Time-based surge
  if (hour >= 7 && hour <= 9 || hour >= 17 && hour <= 19) {
    surgeMultiplier += 0.5; // Peak hours
  }

  if (hour >= 22 || hour <= 6) {
    surgeMultiplier += 0.3; // Night hours
  }

  // Day-based surge
  if (dayOfWeek === 0 || dayOfWeek === 6) { // Weekend
    surgeMultiplier += 0.2;
  }

  // Demand-based surge
  switch (demandLevel) {
    case 'high':
      surgeMultiplier += 0.8;
      break;
    case 'medium':
      surgeMultiplier += 0.3;
      break;
    case 'low':
      surgeMultiplier -= 0.1;
      break;
  }

  // Cap surge multiplier
  surgeMultiplier = Math.min(surgeMultiplier, 3.0);
  surgeMultiplier = Math.max(surgeMultiplier, 0.8);

  return surgeMultiplier;
};

/**
 * Calculate waiting charges
 * @param {number} waitingMinutes - Minutes waited
 * @returns {number} Waiting charge
 */
export const calculateWaitingCharge = (waitingMinutes) => {
  const { WAITING_CHARGE_PER_MINUTE } = FARE_CONSTANTS;
  const freeWaitingMinutes = 5; // First 5 minutes free
  
  if (waitingMinutes <= freeWaitingMinutes) {
    return 0;
  }
  
  const chargeableMinutes = waitingMinutes - freeWaitingMinutes;
  return chargeableMinutes * WAITING_CHARGE_PER_MINUTE;
};