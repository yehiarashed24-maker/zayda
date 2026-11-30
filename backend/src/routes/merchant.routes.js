import { Router } from 'express';
import {
  submitMerchantApplication,
  getMerchantProfile,
  updateMerchantStore,
  getMerchantDashboard,
  listMerchantProducts,
  createMerchantProduct,
  updateMerchantProduct,
  deleteMerchantProduct,
  listMerchantOrders,
  updateMerchantOrderStatus,
} from '../controllers/merchant.controller.js';
import { authenticate } from '../middleware/auth.js';
import { authorize } from '../middleware/authorize.js';
import { validate } from '../middleware/validate.js';
import {
  merchantApplicationSchema,
  merchantStoreUpdateSchema,
  createProductSchema,
  updateProductSchema,
  merchantOrderStatusSchema,
} from '../validators/schemas.js';

const router = Router();

router.use(authenticate);

// Any customer can submit an application and check their profile/status
router.post('/application', authorize('customer', 'merchant'), validate(merchantApplicationSchema), submitMerchantApplication);
router.get('/profile', getMerchantProfile);

// Approved merchant management endpoints
router.patch('/store', authorize('merchant'), validate(merchantStoreUpdateSchema), updateMerchantStore);
router.get('/dashboard', authorize('merchant'), getMerchantDashboard);
router.get('/products', authorize('merchant'), listMerchantProducts);
router.post('/products', authorize('merchant'), validate(createProductSchema), createMerchantProduct);
router.patch('/products/:id', authorize('merchant'), validate(updateProductSchema), updateMerchantProduct);
router.delete('/products/:id', authorize('merchant'), deleteMerchantProduct);
router.get('/orders', authorize('merchant'), listMerchantOrders);
router.patch(
  '/orders/:id/status',
  authorize('merchant'),
  validate(merchantOrderStatusSchema),
  updateMerchantOrderStatus
);

export default router;
