import { Router } from 'express';
import authRoutes from './auth.routes.js';
import productRoutes from './product.routes.js';
import storeRoutes from './store.routes.js';
import merchantRoutes from './merchant.routes.js';
import orderRoutes from './order.routes.js';
import adminRoutes from './admin.routes.js';
import deliveryRoutes from './delivery.routes.js';
import reviewRoutes from './review.routes.js';
import uploadRoutes from './upload.routes.js';
import feedbackRoutes from './feedback.routes.js';
import aiRoutes from './ai.routes.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({
    success: true,
    message: 'ZAYDA API is healthy',
    data: { timestamp: new Date().toISOString() },
  });
});

router.use('/auth', authRoutes);
router.use('/products', productRoutes);
router.use('/stores', storeRoutes);
router.use('/merchant', merchantRoutes);
router.use('/orders', orderRoutes);
router.use('/admin', adminRoutes);
router.use('/delivery', deliveryRoutes);
router.use('/reviews', reviewRoutes);
router.use('/uploads', uploadRoutes);
router.use('/feedback', feedbackRoutes);
router.use('/ai', aiRoutes);

export default router;
