import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    accountId: { type: mongoose.Schema.Types.ObjectId, ref: 'Account', required: true, index: true },
    destinationAccountId: { type: mongoose.Schema.Types.ObjectId, ref: 'Account', default: null },
    title: { type: String, required: true },
    amount: { type: Number, required: true }, // positive = income, negative = expense
    type: {
      type: String,
      enum: ['income', 'expense', 'transfer'],
      required: true,
    },
    category: { type: String, default: 'General' },
    subcategory: { type: String, default: '' },
    date: { type: Date, default: Date.now, index: true },
    notes: { type: String, default: '' },
    tags: [{ type: String }],
    isReconciled: { type: Boolean, default: true },
    receiptUrl: { type: String, default: null },
  },
  { timestamps: true }
);

export default mongoose.model('Transaction', transactionSchema);
