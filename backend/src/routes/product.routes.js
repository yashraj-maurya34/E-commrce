import { Router } from 'express';
import {
  createProduct,
  createReview,
  bestSellerProducts,
  deleteProduct,
  featuredProducts,
  getProduct,
  latestProducts,
  listProducts,
  productCategories,
  updateProduct
} from '../controllers/product.controller.js';
import { adminOnly, protect } from '../middleware/auth.middleware.js';

const router = Router();

router.get('/', listProducts);
router.get('/featured', featuredProducts);
router.get('/latest', latestProducts);
router.get('/best-sellers', bestSellerProducts);
router.get('/categories', productCategories);
router.get('/:slug', getProduct);
router.post('/', protect, adminOnly, createProduct);
router.post('/:id/reviews', protect, createReview);
router.patch('/:id', protect, adminOnly, updateProduct);
router.delete('/:id', protect, adminOnly, deleteProduct);

export default router;
