import mongoose from 'mongoose';
import { TRANSACTION_CATEGORIES } from './Transaction.js';

const budgetSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    category: {
      type: String,
      enum: TRANSACTION_CATEGORIES,
      required: true,
    },
    month: {
      type: String,
      required: true,
      match: [/^\d{4}-(0[1-9]|1[0-2])$/, 'Month must be in YYYY-MM format'],
    },
    limit: {
      type: Number,
      required: true,
      min: [1, 'Budget limit must be at least 1'],
      max: [100000000, 'Budget limit exceeds maximum allowed value'],
    },
  },
  { timestamps: true }
);

budgetSchema.index({ user: 1, category: 1, month: 1 }, { unique: true });

export const Budget = mongoose.model('Budget', budgetSchema);
