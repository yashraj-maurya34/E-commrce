import { Router } from 'express';
import {
  createOrder,
  getOrder,
  listOrders,
  myOrders,
  updateOrderStatus
} from '../controllers/order.controller.js';
import { adminOnly, protect } from '../middleware/auth.middleware.js';

const router = Router();

router.use(protect);
router.post('/', createOrder);
router.get('/mine', myOrders);
router.get('/', adminOnly, listOrders);
router.get('/:id', getOrder);
router.patch('/:id/status', adminOnly, updateOrderStatus);

export default router;
