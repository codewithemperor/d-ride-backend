import Joi from 'joi';

// Phone number regex for Nigerian numbers
const phoneRegex = /^[+]?[234]\d{12}$/;

// Update profile validation schema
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
    .pattern(phoneRegex)
    .optional()
    .messages({
      'string.pattern.base': 'Please provide a valid Nigerian phone number',
    }),
});

// Vehicle details validation schema
export const vehicleDetailsSchema = Joi.object({
  vehicleType: Joi.string()
    .required()
    .messages({
      'any.required': 'Vehicle type is required',
    }),
  vehicleModel: Joi.string()
    .required()
    .messages({
      'any.required': 'Vehicle model is required',
    }),
  plateNumber: Joi.string()
    .pattern(/^[A-Z0-9-]+$/)
    .required()
    .messages({
      'string.pattern.base': 'Plate number must contain only uppercase letters, numbers, and hyphens',
      'any.required': 'Plate number is required',
    }),
});

// Saved address validation schema
export const savedAddressSchema = Joi.object({
  addressType: Joi.string()
    .valid('HOME', 'OFFICE', 'OTHER')
    .required()
    .messages({
      'any.only': 'Address type must be HOME, OFFICE, or OTHER',
      'any.required': 'Address type is required',
    }),
  fullAddress: Joi.string()
    .min(10)
    .max(200)
    .required()
    .messages({
      'string.min': 'Address must be at least 10 characters',
      'string.max': 'Address must not exceed 200 characters',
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
    .optional()
    .default(false),
});

// Update saved address validation schema
export const updateSavedAddressSchema = Joi.object({
  addressType: Joi.string()
    .valid('HOME', 'OFFICE', 'OTHER')
    .optional(),
  fullAddress: Joi.string()
    .min(10)
    .max(200)
    .optional(),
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

// Export all schemas
export const driverValidators = {
  updateProfileSchema,
  vehicleDetailsSchema,
  savedAddressSchema,
  updateSavedAddressSchema,
};