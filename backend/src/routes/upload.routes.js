import { Router } from 'express';
import { uploadImage } from '../controllers/upload.controller.js';
import { adminOnly, protect } from '../middleware/auth.middleware.js';
import { upload } from '../middleware/upload.middleware.js';

const router = Router();

router.post('/image', protect, adminOnly, upload.single('image'), uploadImage);

export default router;
