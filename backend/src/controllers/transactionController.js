import mongoose from 'mongoose';
import { Transaction } from '../models/Transaction.js';
import { AppError, asyncHandler } from '../utils/appError.js';

function getMonthDateRange(month) {
  const [year, mon] = month.split('-').map(Number);
  const start = new Date(Date.UTC(year, mon - 1, 1, 0, 0, 0, 0));
  const end = new Date(Date.UTC(year, mon, 0, 23, 59, 59, 999));
  return { start, end };
}

export const listTransactions = asyncHandler(async (req, res) => {
  const {
    type,
    category,
    search,
    month,
    startDate,
    endDate,
    sortBy = 'date',
    order = 'desc',
    page = '1',
    limit = '20',
  } = req.query;

  const filter = { user: req.user._id };

  if (type && ['expense', 'income'].includes(type)) {
    filter.type = type;
  }
  if (category && category !== 'All') {
    filter.category = category;
  }
  if (month && /^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
    const { start, end } = getMonthDateRange(month);
    filter.date = { $gte: start, $lte: end };
  } else if (startDate || endDate) {
    filter.date = {};
    if (startDate) filter.date.$gte = new Date(startDate);
    if (endDate) filter.date.$lte = new Date(endDate);
  }

  if (search && search.trim()) {
    const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { title: { $regex: escaped, $options: 'i' } },
      { notes: { $regex: escaped, $options: 'i' } },
    ];
  }

  const allowedSortFields = new Set(['date', 'amount', 'createdAt', 'title']);
  const sortField = allowedSortFields.has(sortBy) ? sortBy : 'date';
  const sortOrder = order === 'asc' ? 1 : -1;

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
  const skip = (pageNum - 1) * limitNum;

  const [transactions, total] = await Promise.all([
    Transaction.find(filter)
      .sort({ [sortField]: sortOrder, _id: -1 })
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Transaction.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: transactions,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum) || 1,
    },
  });
});

export const getTransaction = asyncHandler(async (req, res) => {
  const transaction = await Transaction.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!transaction) {
    throw new AppError('Transaction not found', 404);
  }

  res.json({ success: true, data: transaction });
});

export const createTransaction = asyncHandler(async (req, res) => {
  const payload = {
    ...req.body,
    user: req.user._id,
    date: req.body.date ? new Date(req.body.date) : new Date(),
  };

  const transaction = await Transaction.create(payload);

  res.status(201).json({
    success: true,
    data: transaction,
  });
});

export const updateTransaction = asyncHandler(async (req, res) => {
  const updates = { ...req.body };
  if (updates.date) {
    updates.date = new Date(updates.date);
  }

  const transaction = await Transaction.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    updates,
    { new: true, runValidators: true }
  );

  if (!transaction) {
    throw new AppError('Transaction not found', 404);
  }

  res.json({
    success: true,
    data: transaction,
  });
});

export const deleteTransaction = asyncHandler(async (req, res) => {
  const transaction = await Transaction.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!transaction) {
    throw new AppError('Transaction not found', 404);
  }

  res.json({
    success: true,
    message: 'Transaction deleted',
  });
});

export const getSummary = asyncHandler(async (req, res) => {
  const { month } = req.query;
  const match = { user: new mongoose.Types.ObjectId(req.user._id) };

  if (month && /^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
    const { start, end } = getMonthDateRange(month);
    match.date = { $gte: start, $lte: end };
  }

  const [totalsAgg, categoryAgg] = await Promise.all([
    Transaction.aggregate([
      { $match: match },
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
    ]),
    Transaction.aggregate([
      { $match: { ...match, type: 'expense' } },
      {
        $group: {
          _id: '$category',
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      { $sort: { total: -1 } },
    ]),
  ]);

  let totalIncome = 0;
  let totalExpense = 0;
  let transactionCount = 0;

  for (const row of totalsAgg) {
    transactionCount += row.count;
    if (row._id === 'income') totalIncome = row.total;
    if (row._id === 'expense') totalExpense = row.total;
  }

  res.json({
    success: true,
    data: {
      totalIncome,
      totalExpense,
      balance: totalIncome - totalExpense,
      transactionCount,
      categoryBreakdown: categoryAgg.map((c) => ({
        category: c._id,
        total: c.total,
        count: c.count,
      })),
    },
  });
});
