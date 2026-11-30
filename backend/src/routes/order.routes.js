import { Router } from 'express';
import {
  getCheckoutConfig,
  createOrder,
  listMyOrders,
  getOrderById,
  cancelMyOrder,
} from '../controllers/order.controller.js';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createOrderSchema } from '../validators/schemas.js';

const router = Router();

router.get('/config/checkout', getCheckoutConfig);
router.post('/', authenticate, validate(createOrderSchema), createOrder);
router.get('/my', authenticate, listMyOrders);
router.get('/:id', authenticate, getOrderById);
router.patch('/:id/cancel', authenticate, cancelMyOrder);

export default router;
