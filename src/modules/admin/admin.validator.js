import Joi from 'joi';

export const userSearchSchema = Joi.object({
  search: Joi.string()
    .max(100)
    .optional()
    .messages({
      'string.max': 'Search term must not exceed 100 characters',
    }),
  
  role: Joi.string()
    .valid('DRIVER', 'USER', 'ADMIN')
    .optional()
    .messages({
      'any.only': 'Role must be one of: DRIVER, USER, ADMIN',
    }),
  
  status: Joi.string()
    .valid('ACTIVE', 'INACTIVE', 'DELETED')
    .optional()
    .messages({
      'any.only': 'Status must be one of: ACTIVE, INACTIVE, DELETED',
    }),
  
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
});

export const kycActionSchema = Joi.object({
  action: Joi.string()
    .valid('APPROVE', 'REJECT')
    .required()
    .messages({
      'any.only': 'Action must be one of: APPROVE, REJECT',
      'any.required': 'Action is required',
    }),
  
  reason: Joi.string()
    .min(10)
    .max(500)
    .when('action', {
      is: 'REJECT',
      then: Joi.required(),
      otherwise: Joi.optional(),
    })
    .messages({
      'string.min': 'Reason must be at least 10 characters',
      'string.max': 'Reason must not exceed 500 characters',
      'any.required': 'Reason is required when action is REJECT',
    }),
});

export const orderUpdateSchema = Joi.object({
  status: Joi.string()
    .valid('PENDING', 'SEARCHING', 'ACCEPTED', 'DRIVER_EN_ROUTE_TO_PICKUP', 'ARRIVED_AT_PICKUP',
            'PACKAGE_PICKED_UP', 'IN_TRANSIT', 'ARRIVED_AT_DROPOFF', 'DELIVERED', 'COMPLETED',
            'CANCELLED_BY_USER', 'CANCELLED_BY_DRIVER', 'CANCELLED_BY_SYSTEM', 'DISPUTED', 'FAILED')
    .required()
    .messages({
      'any.only': 'Invalid order status',
      'any.required': 'Order status is required',
    }),
  
  notes: Joi.string()
    .min(5)
    .max(200)
    .optional()
    .messages({
      'string.min': 'Notes must be at least 5 characters',
      'string.max': 'Notes must not exceed 200 characters',
    }),
});

export const userUpdateSchema = Joi.object({
  fullName: Joi.string()
    .min(2)
    .max(50)
    .optional()
    .messages({
      'string.min': 'Full name must be at least 2 characters',
      'string.max': 'Full name must not exceed 50 characters',
    }),
  
  email: Joi.string()
    .email()
    .optional()
    .messages({
      'string.email': 'Invalid email format',
    }),
  
  phone: Joi.string()
    .pattern(/^[+]?[1-9]\d{1,14}$/)
    .optional()
    .messages({
      'string.pattern.base': 'Phone number must be in valid international format',
    }),
  
  role: Joi.string()
    .valid('DRIVER', 'USER', 'ADMIN')
    .optional()
    .messages({
      'any.only': 'Role must be one of: DRIVER, USER, ADMIN',
    }),
  
  isActive: Joi.boolean()
    .optional(),
  
  locationState: Joi.string()
    .min(2)
    .max(50)
    .optional()
    .messages({
      'string.min': 'Location state must be at least 2 characters',
      'string.max': 'Location state must not exceed 50 characters',
    }),
});

export const driverUpdateSchema = Joi.object({
  status: Joi.string()
    .valid('OFFLINE', 'ONLINE', 'BUSY', 'UNAVAILABLE')
    .optional()
    .messages({
      'any.only': 'Driver status must be one of: OFFLINE, ONLINE, BUSY, UNAVAILABLE',
    }),
  
  isAvailable: Joi.boolean()
    .optional(),
  
  overallKycStatus: Joi.string()
    .valid('PENDING', 'APPROVED', 'REJECTED')
    .optional()
    .messages({
      'any.only': 'KYC status must be one of: PENDING, APPROVED, REJECTED',
    }),
  
  vehicleType: Joi.string()
    .min(2)
    .max(50)
    .optional()
    .messages({
      'string.min': 'Vehicle type must be at least 2 characters',
      'string.max': 'Vehicle type must not exceed 50 characters',
    }),
  
  vehicleModel: Joi.string()
    .min(3)
    .max(100)
    .optional()
    .messages({
      'string.min': 'Vehicle model must be at least 3 characters',
      'string.max': 'Vehicle model must not exceed 100 characters',
    }),
  
  plateNumber: Joi.string()
    .pattern(/^[A-Za-z0-9\-]+$/)
    .min(5)
    .max(15)
    .optional()
    .messages({
      'string.pattern.base': 'Plate number can only contain letters, numbers, and hyphens',
      'string.min': 'Plate number must be at least 5 characters',
      'string.max': 'Plate number must not exceed 15 characters',
    }),
});

export const disputeFilterSchema = Joi.object({
  status: Joi.string()
    .valid('OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED')
    .optional()
    .messages({
      'any.only': 'Dispute status must be one of: OPEN, IN_PROGRESS, RESOLVED, CLOSED',
    }),
  
  search: Joi.string()
    .max(100)
    .optional()
    .messages({
      'string.max': 'Search term must not exceed 100 characters',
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
  
  page: Joi.number()
    .integer()
    .min(1)
    .default(1)
    .optional(),
  
  limit: Joi.number()
    .integer()
    .min(1)
    .max(100)
    .default(20)
    .optional(),
});

export const notificationSendSchema = Joi.object({
  userId: Joi.string()
    .uuid()
    .required()
    .messages({
      'string.guid': 'Invalid user ID format',
      'any.required': 'User ID is required',
    }),
  
  title: Joi.string()
    .min(1)
    .max(100)
    .required()
    .messages({
      'string.empty': 'Title is required',
      'string.min': 'Title must be at least 1 character',
      'string.max': 'Title must not exceed 100 characters',
      'any.required': 'Title is required',
    }),
  
  body: Joi.string()
    .min(1)
    .max(500)
    .required()
    .messages({
      'string.empty': 'Body is required',
      'string.min': 'Body must be at least 1 character',
      'string.max': 'Body must not exceed 500 characters',
      'any.required': 'Body is required',
    }),
  
  type: Joi.string()
    .max(50)
    .optional()
    .messages({
      'string.max': 'Type must not exceed 50 characters',
    }),
  
  channels: Joi.array()
    .items(Joi.string().valid('PUSH', 'EMAIL', 'SMS'))
    .min(1)
    .required()
    .messages({
      'array.min': 'At least one channel must be specified',
      'any.required': 'Channels are required',
    }),
  
  data: Joi.object()
    .optional()
    .messages({
      'object.base': 'Data must be an object',
    }),
});

export const statsFilterSchema = Joi.object({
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
  
  period: Joi.string()
    .valid('TODAY', 'WEEK', 'MONTH', 'YEAR')
    .default('TODAY')
    .optional()
    .messages({
      'any.only': 'Period must be one of: TODAY, WEEK, MONTH, YEAR',
    }),
});