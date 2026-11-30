import { Router } from 'express';
import {
  googleLogin,
  demoLogin,
  courierLogin,
  getMe,
  updateMe,
  logout,
} from '../controllers/auth.controller.js';
import { authenticate } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimiter.js';
import { validate } from '../middleware/validate.js';
import {
  googleAuthSchema,
  demoLoginSchema,
  courierLoginSchema,
  updateProfileSchema,
} from '../validators/schemas.js';

const router = Router();

router.post('/google', authLimiter, validate(googleAuthSchema), googleLogin);
router.post('/demo-login', authLimiter, validate(demoLoginSchema), demoLogin);
router.post('/courier-login', authLimiter, validate(courierLoginSchema), courierLogin);
router.get('/me', authenticate, getMe);
router.patch('/me', authenticate, validate(updateProfileSchema), updateMe);
router.post('/logout', authenticate, logout);

export default router;
