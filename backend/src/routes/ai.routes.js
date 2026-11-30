import { Router } from 'express';
import { aiChat } from '../controllers/ai.controller.js';
import { optionalAuth } from '../middleware/auth.js';
import { aiLimiter } from '../middleware/rateLimiter.js';
import { validate } from '../middleware/validate.js';
import { aiChatSchema } from '../validators/schemas.js';

const router = Router();

router.post('/chat', aiLimiter, optionalAuth, validate(aiChatSchema), aiChat);

export default router;
