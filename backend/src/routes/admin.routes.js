import { Router } from 'express';
import { adminSummary, salesReport } from '../controllers/admin.controller.js';
import { adminOnly, protect } from '../middleware/auth.middleware.js';

const router = Router();

router.use(protect, adminOnly);
router.get('/summary', adminSummary);
router.get('/analytics/sales', salesReport);

export default router;