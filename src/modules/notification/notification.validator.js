import Joi from 'joi';

export const registerDeviceSchema = Joi.object({
  token: Joi.string()
    .min(20)
    .max(500)
    .required()
    .messages({
      'string.empty': 'Device token is required',
      'string.min': 'Device token must be at least 20 characters',
      'string.max': 'Device token must not exceed 500 characters',
      'any.required': 'Device token is required',
    }),
  
  platform: Joi.string()
    .valid('IOS', 'ANDROID', 'WEB')
    .required()
    .messages({
      'any.only': 'Platform must be one of: IOS, ANDROID, WEB',
      'any.required': 'Platform is required',
    }),
  
  deviceId: Joi.string()
    .max(100)
    .optional()
    .messages({
      'string.max': 'Device ID must not exceed 100 characters',
    }),
});

export const sendTestNotificationSchema = Joi.object({
  title: Joi.string()
    .min(1)
    .max(100)
    .required()
    .messages({
      'string.empty': 'Title is required',
      'string.max': 'Title must not exceed 100 characters',
      'any.required': 'Title is required',
    }),
  
  body: Joi.string()
    .min(1)
    .max(200)
    .required()
    .messages({
      'string.empty': 'Body is required',
      'string.max': 'Body must not exceed 200 characters',
      'any.required': 'Body is required',
    }),
  
  data: Joi.object()
    .optional()
    .messages({
      'object.base': 'Data must be an object',
    }),
});

export const markAsReadSchema = Joi.object({
  notificationId: Joi.string()
    .uuid()
    .required()
    .messages({
      'string.guid': 'Invalid notification ID format',
      'any.required': 'Notification ID is required',
    }),
});

export const getNotificationHistorySchema = Joi.object({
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
    .valid('PENDING', 'SENT', 'FAILED', 'READ')
    .optional()
    .messages({
      'any.only': 'Status must be one of: PENDING, SENT, FAILED, READ',
    }),
  
  type: Joi.string()
    .optional()
    .messages({
      'string.base': 'Type must be a string',
    }),
});