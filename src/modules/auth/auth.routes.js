import { Router } from 'express';
import { validate } from '../../shared/middleware/validate.js';
import { 
  signupController, 
  loginController, 
  requestPasswordResetController, 
  verifyOtpController, 
  setNewPasswordController, 
  logoutController 
} from './auth.controller.js';
import { 
  authenticate, 
  requireRole 
} from './auth.middleware.js';
import { authValidators } from './auth.validator.js';

const router = Router();

// Public routes
router.post('/signup', validate(authValidators.signupSchema), signupController);
router.post('/login', validate(authValidators.loginSchema), loginController);
router.post('/reset-password/request', validate(authValidators.resetPasswordRequestSchema), requestPasswordResetController);
router.post('/reset-password/verify-otp', validate(authValidators.verifyOtpSchema), verifyOtpController);
router.post('/reset-password/set-new', validate(authValidators.setNewPasswordSchema), setNewPasswordController);

// Protected routes
router.post('/logout', authenticate, logoutController);

export default router;