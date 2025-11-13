import Joi from 'joi';

export const createDisputeSchema = Joi.object({
  deliveryId: Joi.string()
    .uuid()
    .required()
    .messages({
      'string.guid': 'Invalid delivery ID format',
      'any.required': 'Delivery ID is required',
    }),
  
  issueTitle: Joi.string()
    .min(5)
    .max(100)
    .required()
    .messages({
      'string.empty': 'Issue title is required',
      'string.min': 'Issue title must be at least 5 characters',
      'string.max': 'Issue title must not exceed 100 characters',
      'any.required': 'Issue title is required',
    }),
  
  description: Joi.string()
    .min(20)
    .max(500)
    .required()
    .messages({
      'string.empty': 'Description is required',
      'string.min': 'Description must be at least 20 characters',
      'string.max': 'Description must not exceed 500 characters',
      'any.required': 'Description is required',
    }),
});

export const updateDisputeSchema = Joi.object({
  resolutionNotes: Joi.string()
    .min(10)
    .max(1000)
    .optional()
    .messages({
      'string.min': 'Resolution notes must be at least 10 characters',
      'string.max': 'Resolution notes must not exceed 1000 characters',
    }),
  
  status: Joi.string()
    .valid('OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED')
    .optional()
    .messages({
      'any.only': 'Status must be one of: OPEN, IN_PROGRESS, RESOLVED, CLOSED',
    }),
});

export const resolveDisputeSchema = Joi.object({
  resolutionNotes: Joi.string()
    .min(10)
    .max(1000)
    .required()
    .messages({
      'string.empty': 'Resolution notes are required',
      'string.min': 'Resolution notes must be at least 10 characters',
      'string.max': 'Resolution notes must not exceed 1000 characters',
      'any.required': 'Resolution notes are required',
    }),
  
  finalAction: Joi.string()
    .valid('REFUND_ISSUED', 'DRIVER_PENALIZED', 'NO_ACTION', 'CUSTOMER_COMPENSATED')
    .required()
    .messages({
      'any.only': 'Final action must be one of: REFUND_ISSUED, DRIVER_PENALIZED, NO_ACTION, CUSTOMER_COMPENSATED',
      'any.required': 'Final action is required',
    }),
});

export const getDisputesSchema = Joi.object({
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
    .valid('OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED')
    .optional()
    .messages({
      'any.only': 'Status must be one of: OPEN, IN_PROGRESS, RESOLVED, CLOSED',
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
});