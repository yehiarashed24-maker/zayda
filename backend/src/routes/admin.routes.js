import { Router } from 'express';
import {
  getAdminStats,
  listUsers,
  updateUser,
  listMerchantApplications,
  reviewMerchantApplication,
  listAllOrders,
  assignDeliveryPerson,
  getSettings,
  updateSettings,
} from '../controllers/admin.controller.js';
import { authenticate } from '../middleware/auth.js';
import { authorize } from '../middleware/authorize.js';
import { validate } from '../middleware/validate.js';
import {
  adminMerchantDecisionSchema,
  adminUserUpdateSchema,
  adminAssignDeliverySchema,
  adminSettingsSchema,
} from '../validators/schemas.js';

const router = Router();

router.use(authenticate, authorize('admin'));

router.get('/stats', getAdminStats);
router.get('/users', listUsers);
router.patch('/users/:id', validate(adminUserUpdateSchema), updateUser);
router.get('/merchants/applications', listMerchantApplications);
router.patch(
  '/merchants/applications/:storeId',
  validate(adminMerchantDecisionSchema),
  reviewMerchantApplication
);
router.get('/orders', listAllOrders);
router.patch(
  '/orders/:id/assign-delivery',
  validate(adminAssignDeliverySchema),
  assignDeliveryPerson
);
router.get('/settings', getSettings);
router.patch('/settings', validate(adminSettingsSchema), updateSettings);

export default router;
