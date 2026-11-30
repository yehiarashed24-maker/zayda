import { Router } from 'express';
import { submitFeedback, listFeedback } from '../controllers/feedback.controller.js';
import { authenticate, optionalAuth } from '../middleware/auth.js';
import { authorize } from '../middleware/authorize.js';
import { validate } from '../middleware/validate.js';
import { feedbackSchema } from '../validators/schemas.js';

const router = Router();

router.post('/', optionalAuth, validate(feedbackSchema), submitFeedback);
router.get('/', authenticate, authorize('admin'), listFeedback);

export default router;
