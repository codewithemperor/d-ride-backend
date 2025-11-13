import Joi from 'joi';

export const uploadDocumentSchema = Joi.object({
  // Document type is validated in controller based on route
});

export const vehicleDetailsSchema = Joi.object({
  vehicleType: Joi.string()
    .min(2)
    .max(50)
    .required()
    .messages({
      'string.empty': 'Vehicle type is required',
      'string.min': 'Vehicle type must be at least 2 characters',
      'string.max': 'Vehicle type must not exceed 50 characters',
      'any.required': 'Vehicle type is required',
    }),
  
  vehicleModel: Joi.string()
    .min(3)
    .max(100)
    .required()
    .messages({
      'string.empty': 'Vehicle model is required',
      'string.min': 'Vehicle model must be at least 3 characters',
      'string.max': 'Vehicle model must not exceed 100 characters',
      'any.required': 'Vehicle model is required',
    }),
  
  plateNumber: Joi.string()
    .pattern(/^[A-Za-z0-9\-]+$/)
    .min(5)
    .max(15)
    .required()
    .messages({
      'string.empty': 'Plate number is required',
      'string.pattern.base': 'Plate number can only contain letters, numbers, and hyphens',
      'string.min': 'Plate number must be at least 5 characters',
      'string.max': 'Plate number must not exceed 15 characters',
      'any.required': 'Plate number is required',
    }),
});

export const getDocumentUrlSchema = Joi.object({
  documentType: Joi.string()
    .valid('nationalId', 'driversLicense', 'vehicleReg')
    .required()
    .messages({
      'any.only': 'Document type must be one of: nationalId, driversLicense, vehicleReg',
      'any.required': 'Document type is required',
    }),
});