import { Router } from 'express';
import { listAssignedOrders, updateDeliveryOrderStatus } from '../controllers/delivery.controller.js';
import { authenticate } from '../middleware/auth.js';
import { authorize } from '../middleware/authorize.js';
import { validate } from '../middleware/validate.js';
import { deliveryOrderStatusSchema } from '../validators/schemas.js';

const router = Router();

router.use(authenticate, authorize('delivery'));

router.get('/orders', listAssignedOrders);
router.patch('/orders/:id/status', validate(deliveryOrderStatusSchema), updateDeliveryOrderStatus);

export default router;
