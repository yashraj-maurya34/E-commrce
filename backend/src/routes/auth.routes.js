import { Router } from 'express';
import {
  addWishlist,
  forgotPassword,
  getWishlist,
  login,
  me,
  register,
  removeWishlist,
  resetPassword,
  updateProfile
} from '../controllers/auth.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.post('/forgot-password', forgotPassword);
router.patch('/reset-password/:token', resetPassword);
router.get('/me', protect, me);
router.patch('/me', protect, updateProfile);
router.get('/wishlist', protect, getWishlist);
router.post('/wishlist/:productId', protect, addWishlist);
router.delete('/wishlist/:productId', protect, removeWishlist);

export default router;
