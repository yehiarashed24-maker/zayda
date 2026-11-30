import { Router } from 'express';
import { createReview, listStoreReviews } from '../controllers/review.controller.js';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createReviewSchema } from '../validators/schemas.js';

const router = Router();

router.get('/store/:storeId', listStoreReviews);
router.post('/', authenticate, validate(createReviewSchema), createReview);

export default router;
