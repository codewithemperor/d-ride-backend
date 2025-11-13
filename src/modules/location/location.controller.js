import { updateLocation, getLocationHistory } from './location.service.js';
import { successResponse, errorResponse, validationErrorResponse } from '../../shared/utils/response.js';
import { logger } from '../../shared/utils/logger.js';
import { ValidationError } from '../../shared/errors/index.js';

/**
 * Update driver location controller
 */
export const updateLocationController = async (req, res, next) => {
  try {
    const driverId = req.user.userId;
    const locationData = req.body;

    // Validate location data
    const { lat, lng, accuracy, speed, heading } = locationData;

    if (typeof lat !== 'number' || lat < -90 || lat > 90) {
      return validationErrorResponse(res, [{
        field: 'lat',
        message: 'Latitude must be between -90 and 90',
      }]);
    }

    if (typeof lng !== 'number' || lng < -180 || lng > 180) {
      return validationErrorResponse(res, [{
        field: 'lng',
        message: 'Longitude must be between -180 and 180',
      }]);
    }

    if (accuracy !== undefined && (typeof accuracy !== 'number' || accuracy < 0)) {
      return validationErrorResponse(res, [{
        field: 'accuracy',
        message: 'Accuracy must be a positive number',
      }]);
    }

    if (speed !== undefined && (typeof speed !== 'number' || speed < 0)) {
      return validationErrorResponse(res, [{
        field: 'speed',
        message: 'Speed must be a positive number',
      }]);
    }

    if (heading !== undefined && (typeof heading !== 'number' || heading < 0 || heading > 360)) {
      return validationErrorResponse(res, [{
        field: 'heading',
        message: 'Heading must be between 0 and 360',
      }]);
    }

    const result = await updateLocation(driverId, locationData);

    return successResponse(
      res,
      'Location updated successfully',
      result
    );
  } catch (error) {
    logger.error('Update location controller error:', error);
    next(error);
  }
};

/**
 * Get location history controller
 */
export const getLocationHistoryController = async (req, res, next) => {
  try {
    const driverId = req.user.userId;
    const { startDate, endDate } = req.query;

    // Parse and validate date parameters
    let parsedStartDate, parsedEndDate;

    if (startDate) {
      parsedStartDate = new Date(startDate);
      if (isNaN(parsedStartDate.getTime())) {
        return validationErrorResponse(res, [{
          field: 'startDate',
          message: 'Invalid start date format',
        }]);
      }
    } else {
      // Default to 7 days ago
      parsedStartDate = new Date();
      parsedStartDate.setDate(parsedStartDate.getDate() - 7);
    }

    if (endDate) {
      parsedEndDate = new Date(endDate);
      if (isNaN(parsedEndDate.getTime())) {
        return validationErrorResponse(res, [{
          field: 'endDate',
          message: 'Invalid end date format',
        }]);
      }
    } else {
      // Default to now
      parsedEndDate = new Date();
    }

    // Validate date range
    if (parsedStartDate >= parsedEndDate) {
      return validationErrorResponse(res, [{
        field: 'dateRange',
        message: 'Start date must be before end date',
      }]);
    }

    // Limit date range to 30 days
    const maxRange = 30 * 24 * 60 * 60 * 1000; // 30 days in milliseconds
    if (parsedEndDate - parsedStartDate > maxRange) {
      return validationErrorResponse(res, [{
        field: 'dateRange',
        message: 'Date range cannot exceed 30 days',
      }]);
    }

    const history = await getLocationHistory(driverId, parsedStartDate, parsedEndDate);

    return successResponse(
      res,
      'Location history retrieved successfully',
      history
    );
  } catch (error) {
    logger.error('Get location history controller error:', error);
    next(error);
  }
};