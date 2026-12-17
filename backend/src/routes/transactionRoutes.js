import { Router } from 'express';
import {
  createTransaction,
  deleteTransaction,
  getSummary,
  getTransaction,
  listTransactions,
  updateTransaction,
} from '../controllers/transactionController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { transactionSchema, transactionUpdateSchema } from '../validators/schemas.js';

const router = Router();

router.use(protect);

router.get('/summary', getSummary);
router.route('/').get(listTransactions).post(validate(transactionSchema), createTransaction);
router
  .route('/:id')
  .get(getTransaction)
  .patch(validate(transactionUpdateSchema), updateTransaction)
  .delete(deleteTransaction);

export default router;
