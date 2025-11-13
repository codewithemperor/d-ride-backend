import Joi from 'joi';

export const updateProfileSchema = Joi.object({
  fullName: Joi.string()
    .min(2)
    .max(50)
    .optional()
    .messages({
      'string.min': 'Full name must be at least 2 characters',
      'string.max': 'Full name must not exceed 50 characters',
    }),
  
  phoneNumber: Joi.string()
    .pattern(/^[+]?[1-9]\d{1,14}$/)
    .optional()
    .messages({
      'string.pattern.base': 'Phone number must be in valid international format',
    }),
  
  locationState: Joi.string()
    .min(2)
    .max(50)
    .optional()
    .messages({
      'string.min': 'Location state must be at least 2 characters',
      'string.max': 'Location state must not exceed 50 characters',
    }),
});

export const createSavedAddressSchema = Joi.object({
  addressType: Joi.string()
    .valid('HOME', 'OFFICE', 'OTHER')
    .required()
    .messages({
      'any.only': 'Address type must be one of: HOME, OFFICE, OTHER',
      'any.required': 'Address type is required',
    }),
  
  fullAddress: Joi.string()
    .min(10)
    .max(200)
    .required()
    .messages({
      'string.empty': 'Full address is required',
      'string.min': 'Full address must be at least 10 characters',
      'string.max': 'Full address must not exceed 200 characters',
      'any.required': 'Full address is required',
    }),
  
  coordinates: Joi.object({
    lat: Joi.number()
      .min(-90)
      .max(90)
      .required(),
    lng: Joi.number()
      .min(-180)
      .max(180)
      .required(),
  }).optional(),
  
  isDefault: Joi.boolean()
    .default(false)
    .optional(),
});

export const updateSavedAddressSchema = Joi.object({
  addressType: Joi.string()
    .valid('HOME', 'OFFICE', 'OTHER')
    .optional()
    .messages({
      'any.only': 'Address type must be one of: HOME, OFFICE, OTHER',
    }),
  
  fullAddress: Joi.string()
    .min(10)
    .max(200)
    .optional()
    .messages({
      'string.min': 'Full address must be at least 10 characters',
      'string.max': 'Full address must not exceed 200 characters',
    }),
  
  coordinates: Joi.object({
    lat: Joi.number()
      .min(-90)
      .max(90)
      .required(),
    lng: Joi.number()
      .min(-180)
      .max(180)
      .required(),
  }).optional(),
  
  isDefault: Joi.boolean()
    .optional(),
});

export const cancelOrderSchema = Joi.object({
  reason: Joi.string()
    .min(5)
    .max(200)
    .required()
    .messages({
      'string.empty': 'Cancellation reason is required',
      'string.min': 'Cancellation reason must be at least 5 characters',
      'string.max': 'Cancellation reason must not exceed 200 characters',
      'any.required': 'Cancellation reason is required',
    }),
});

export const rateOrderSchema = Joi.object({
  rating: Joi.number()
    .integer()
    .min(1)
    .max(5)
    .required()
    .messages({
      'number.base': 'Rating must be a number',
      'number.integer': 'Rating must be an integer',
      'number.min': 'Rating must be at least 1',
      'number.max': 'Rating must not exceed 5',
      'any.required': 'Rating is required',
    }),
  
  review: Joi.string()
    .min(5)
    .max(500)
    .optional()
    .messages({
      'string.min': 'Review must be at least 5 characters',
      'string.max': 'Review must not exceed 500 characters',
    }),
});

export const getOrderHistorySchema = Joi.object({
  page: Joi.number()
    .integer()
    .min(1)
    .default(1)
    .messages({
      'number.base': 'Page must be a number',
      'number.integer': 'Page must be an integer',
      'number.min': 'Page must be at least 1',
    }),
  
  limit: Joi.number()
    .integer()
    .min(1)
    .max(100)
    .default(20)
    .messages({
      'number.base': 'Limit must be a number',
      'number.integer': 'Limit must be an integer',
      'number.min': 'Limit must be at least 1',
      'number.max': 'Limit must not exceed 100',
    }),
  
  status: Joi.string()
    .valid('PENDING', 'SEARCHING', 'ACCEPTED', 'DRIVER_EN_ROUTE_TO_PICKUP', 'ARRIVED_AT_PICKUP', 
            'PACKAGE_PICKED_UP', 'IN_TRANSIT', 'ARRIVED_AT_DROPOFF', 'DELIVERED', 'COMPLETED',
            'CANCELLED_BY_USER', 'CANCELLED_BY_DRIVER', 'CANCELLED_BY_SYSTEM', 'DISPUTED', 'FAILED')
    .optional()
    .messages({
      'any.only': 'Invalid order status',
    }),
  
  startDate: Joi.date()
    .optional()
    .messages({
      'date.base': 'Start date must be a valid date',
    }),
  
  endDate: Joi.date()
    .optional()
    .messages({
      'date.base': 'End date must be a valid date',
    }),
});