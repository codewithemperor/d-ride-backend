import Joi from 'joi';

// Estimate fare validation schema
export const estimateFareSchema = Joi.object({
  pickupCoords: Joi.object({
    lat: Joi.number()
      .min(-90)
      .max(90)
      .required()
      .messages({
        'number.min': 'Latitude must be between -90 and 90',
        'number.max': 'Latitude must be between -90 and 90',
        'any.required': 'Pickup latitude is required',
      }),
    lng: Joi.number()
      .min(-180)
      .max(180)
      .required()
      .messages({
        'number.min': 'Longitude must be between -180 and 180',
        'number.max': 'Longitude must be between -180 and 180',
        'any.required': 'Pickup longitude is required',
      }),
  }).required()
    .messages({
      'any.required': 'Pickup coordinates are required',
    }),
  dropoffCoords: Joi.object({
    lat: Joi.number()
      .min(-90)
      .max(90)
      .required()
      .messages({
        'number.min': 'Latitude must be between -90 and 90',
        'number.max': 'Latitude must be between -90 and 90',
        'any.required': 'Dropoff latitude is required',
      }),
    lng: Joi.number()
      .min(-180)
      .max(180)
      .required()
      .messages({
        'number.min': 'Longitude must be between -180 and 180',
        'number.max': 'Longitude must be between -180 and 180',
        'any.required': 'Dropoff longitude is required',
      }),
  }).required()
    .messages({
      'any.required': 'Dropoff coordinates are required',
    }),
  packageDetails: Joi.object({
    weight: Joi.number()
      .min(0.1)
      .max(50)
      .optional(),
    isFragile: Joi.boolean()
      .optional(),
    description: Joi.string()
      .max(500)
      .optional(),
  }).optional(),
});

// Create delivery validation schema
export const createDeliverySchema = Joi.object({
  pickupAddress: Joi.string()
    .min(10)
    .max(200)
    .required()
    .messages({
      'string.min': 'Pickup address must be at least 10 characters',
      'string.max': 'Pickup address must not exceed 200 characters',
      'any.required': 'Pickup address is required',
    }),
  pickupCoords: Joi.object({
    lat: Joi.number()
      .min(-90)
      .max(90)
      .required(),
    lng: Joi.number()
      .min(-180)
      .max(180)
      .required(),
  }).required(),
  dropoffAddress: Joi.string()
    .min(10)
    .max(200)
    .required()
    .messages({
      'string.min': 'Dropoff address must be at least 10 characters',
      'string.max': 'Dropoff address must not exceed 200 characters',
      'any.required': 'Dropoff address is required',
    }),
  dropoffCoords: Joi.object({
    lat: Joi.number()
      .min(-90)
      .max(90)
      .required(),
    lng: Joi.number()
      .min(-180)
      .max(180)
      .required(),
  }).required(),
  receiverPhoneNumber: Joi.string()
    .pattern(/^[+]?[234]\d{12}$/)
    .required()
    .messages({
      'string.pattern.base': 'Please provide a valid Nigerian phone number',
      'any.required': 'Receiver phone number is required',
    }),
  goodsImageUrl: Joi.string()
    .uri()
    .optional()
    .messages({
      'string.uri': 'Goods image URL must be a valid URL',
    }),
  packageDescription: Joi.string()
    .max(500)
    .optional()
    .messages({
      'string.max': 'Package description must not exceed 500 characters',
    }),
  estimatedFare: Joi.number()
    .positive()
    .required()
    .messages({
      'number.positive': 'Estimated fare must be a positive number',
      'any.required': 'Estimated fare is required',
    }),
  paymentMethod: Joi.string()
    .valid('CASH', 'CARD', 'WALLET', 'BANK_TRANSFER')
    .required()
    .messages({
      'any.only': 'Payment method must be CASH, CARD, WALLET, or BANK_TRANSFER',
      'any.required': 'Payment method is required',
    }),
});

// Update status validation schema
export const updateStatusSchema = Joi.object({
  status: Joi.string()
    .valid(
      'PENDING', 'SEARCHING', 'OFFERED', 'ACCEPTED', 'REJECTED_BY_DRIVER',
      'DRIVER_EN_ROUTE_TO_PICKUP', 'ARRIVED_AT_PICKUP', 'PACKAGE_PICKED_UP',
      'IN_TRANSIT', 'ARRIVED_AT_DROPOFF', 'DELIVERED', 'COMPLETED',
      'CANCELLED_BY_USER', 'CANCELLED_BY_DRIVER', 'CANCELLED_BY_SYSTEM',
      'DISPUTED', 'FAILED'
    )
    .required()
    .messages({
      'any.only': 'Invalid order status',
      'any.required': 'Status is required',
    }),
  notes: Joi.string()
    .max(500)
    .optional()
    .messages({
      'string.max': 'Notes must not exceed 500 characters',
    }),
});

// Export all schemas
export const deliveryValidators = {
  estimateFareSchema,
  createDeliverySchema,
  updateStatusSchema,
};