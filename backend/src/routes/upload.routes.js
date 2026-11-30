import { Router } from 'express';
import { uploadImage } from '../controllers/upload.controller.js';
import { authenticate } from '../middleware/auth.js';
import { authorize } from '../middleware/authorize.js';
import { imageUpload } from '../middleware/upload.js';

const router = Router();

router.post(
  '/image',
  authenticate,
  authorize('merchant', 'admin', 'customer'),
  imageUpload.single('image'),
  uploadImage
);

export default router;
