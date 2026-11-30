import { Router } from 'express';
import { listStores, getStoreById, getStoreProducts } from '../controllers/store.controller.js';

const router = Router();

router.get('/', listStores);
router.get('/:id', getStoreById);
router.get('/:id/products', getStoreProducts);

export default router;
