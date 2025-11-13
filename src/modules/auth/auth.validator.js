import Joi from 'joi';

// Phone number regex for Nigerian numbers
const phoneRegex = /^[+]?[234]\d{12}$/;

// Password regex: at least 8 characters, uppercase, lowercase, number
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

// Email regex
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Signup validation schema
export const signupSchema = Joi.object({
  email: Joi.string()
    .pattern(emailRegex)
    .required()
    .messages({
      'string.pattern.base': 'Please provide a valid email address',
      'any.required': 'Email is required',
    }),
  phoneNumber: Joi.string()
    .pattern(phoneRegex)
    .required()
    .messages({
      'string.pattern.base': 'Please provide a valid Nigerian phone number',
      'any.required': 'Phone number is required',
    }),
  password: Joi.string()
    .pattern(passwordRegex)
    .required()
    .messages({
      'string.pattern.base': 'Password must be at least 8 characters with uppercase, lowercase, and number',
      'any.required': 'Password is required',
    }),
  role: Joi.string()
    .valid('DRIVER', 'USER')
    .required()
    .messages({
      'any.only': 'Role must be either DRIVER or USER',
      'any.required': 'Role is required',
    }),
  locationState: Joi.string()
    .when('role', {
      is: 'DRIVER',
      then: Joi.required(),
      otherwise: Joi.optional(),
    })
    .messages({
      'any.required': 'Location state is required for drivers',
    }),
  fullName: Joi.string()
    .min(2)
    .max(50)
    .required()
    .messages({
      'string.min': 'Full name must be at least 2 characters',
      'string.max': 'Full name must not exceed 50 characters',
      'any.required': 'Full name is required',
    }),
});

// Login validation schema
export const loginSchema = Joi.object({
  email: Joi.string()
    .pattern(emailRegex)
    .required()
    .messages({
      'string.pattern.base': 'Please provide a valid email address',
      'any.required': 'Email is required',
    }),
  password: Joi.string()
    .required()
    .messages({
      'any.required': 'Password is required',
    }),
});

// Reset password request schema
export const resetPasswordRequestSchema = Joi.object({
  email: Joi.string()
    .pattern(emailRegex)
    .required()
    .messages({
      'string.pattern.base': 'Please provide a valid email address',
      'any.required': 'Email is required',
    }),
});

// OTP verification schema
export const verifyOtpSchema = Joi.object({
  email: Joi.string()
    .pattern(emailRegex)
    .required()
    .messages({
      'string.pattern.base': 'Please provide a valid email address',
      'any.required': 'Email is required',
    }),
  otp: Joi.string()
    .pattern(/^\d{6}$/)
    .required()
    .messages({
      'string.pattern.base': 'OTP must be exactly 6 digits',
      'any.required': 'OTP is required',
    }),
});

// Set new password schema
export const setNewPasswordSchema = Joi.object({
  resetToken: Joi.string()
    .required()
    .messages({
      'any.required': 'Reset token is required',
    }),
  newPassword: Joi.string()
    .pattern(passwordRegex)
    .required()
    .messages({
      'string.pattern.base': 'Password must be at least 8 characters with uppercase, lowercase, and number',
      'any.required': 'New password is required',
    }),
});

// Export all schemas
export const authValidators = {
  signupSchema,
  loginSchema,
  resetPasswordRequestSchema,
  verifyOtpSchema,
  setNewPasswordSchema,
};