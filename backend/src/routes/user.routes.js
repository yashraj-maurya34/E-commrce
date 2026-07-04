import { Router } from 'express';
import { listUsers, updateUserRole } from '../controllers/user.controller.js';
import { adminOnly, protect } from '../middleware/auth.middleware.js';

const router = Router();

router.use(protect, adminOnly);
router.get('/', listUsers);
router.patch('/:id', updateUserRole);

export default router;
