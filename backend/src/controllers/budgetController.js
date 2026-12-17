import mongoose from 'mongoose';
import { Budget } from '../models/Budget.js';
import { Transaction } from '../models/Transaction.js';
import { AppError, asyncHandler } from '../utils/appError.js';

function getCurrentMonth() {
  return new Date().toISOString().slice(0, 7);
}

export const listBudgets = asyncHandler(async (req, res) => {
  const month =
    req.query.month && /^\d{4}-(0[1-9]|1[0-2])$/.test(req.query.month)
      ? req.query.month
      : getCurrentMonth();

  const [year, mon] = month.split('-').map(Number);
  const start = new Date(Date.UTC(year, mon - 1, 1, 0, 0, 0, 0));
  const end = new Date(Date.UTC(year, mon, 0, 23, 59, 59, 999));

  const [budgets, spentAgg] = await Promise.all([
    Budget.find({ user: req.user._id, month }).sort({ category: 1 }).lean(),
    Transaction.aggregate([
      {
        $match: {
          user: new mongoose.Types.ObjectId(req.user._id),
          type: 'expense',
          date: { $gte: start, $lte: end },
        },
      },
      {
        $group: {
          _id: '$category',
          spent: { $sum: '$amount' },
        },
      },
    ]),
  ]);

  const spentMap = new Map(spentAgg.map((s) => [s._id, s.spent]));

  const enriched = budgets.map((b) => {
    const spent = spentMap.get(b.category) || 0;
    const percentage = Math.round((spent / b.limit) * 100);
    return {
      ...b,
      spent,
      remaining: b.limit - spent,
      percentage,
    };
  });

  res.json({
    success: true,
    month,
    data: enriched,
  });
});

export const upsertBudget = asyncHandler(async (req, res) => {
  const { category, month, limit } = req.body;

  const budget = await Budget.findOneAndUpdate(
    { user: req.user._id, category, month },
    { limit },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  );

  res.status(201).json({
    success: true,
    data: budget,
  });
});

export const deleteBudget = asyncHandler(async (req, res) => {
  const budget = await Budget.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!budget) {
    throw new AppError('Budget not found', 404);
  }

  res.json({
    success: true,
    message: 'Budget removed',
  });
});
