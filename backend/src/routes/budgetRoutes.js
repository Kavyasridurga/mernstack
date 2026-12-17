import { Router } from 'express';
import { deleteBudget, listBudgets, upsertBudget } from '../controllers/budgetController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { budgetSchema } from '../validators/schemas.js';

const router = Router();

router.use(protect);

router.route('/').get(listBudgets).post(validate(budgetSchema), upsertBudget);
router.delete('/:id', deleteBudget);

export default router;
