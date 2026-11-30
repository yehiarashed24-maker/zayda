import { Router } from 'express';
import {
  listProducts,
  getFeaturedProducts,
  getNearExpiryProducts,
  getSurplusProducts,
  getProductById,
} from '../controllers/product.controller.js';

const router = Router();

router.get('/', listProducts);
router.get('/featured', getFeaturedProducts);
router.get('/near-expiry', getNearExpiryProducts);
router.get('/surplus', getSurplusProducts);
router.get('/:id', getProductById);

export default router;
