import mongoose from 'mongoose';

export const TRANSACTION_TYPES = ['expense', 'income'];

export const TRANSACTION_CATEGORIES = [
  'Food',
  'Transport',
  'Housing',
  'Utilities',
  'Entertainment',
  'Education',
  'Health',
  'Shopping',
  'Salary',
  'Freelance',
  'Other',
];

const transactionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [2, 'Title must be at least 2 characters'],
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0.01, 'Amount must be greater than 0'],
      max: [100000000, 'Amount exceeds maximum allowed limit'],
    },
    type: {
      type: String,
      enum: {
        values: TRANSACTION_TYPES,
        message: 'Type must be either expense or income',
      },
      required: true,
    },
    category: {
      type: String,
      enum: {
        values: TRANSACTION_CATEGORIES,
        message: 'Invalid transaction category',
      },
      required: true,
    },
    date: {
      type: Date,
      required: [true, 'Date is required'],
      default: Date.now,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [300, 'Notes cannot exceed 300 characters'],
      default: '',
    },
  },
  { timestamps: true }
);

transactionSchema.index({ user: 1, date: -1 });

export const Transaction = mongoose.model('Transaction', transactionSchema);
