import mongoose from 'mongoose';

const budgetSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true },
    category: { type: String, required: true },
    limitAmount: { type: Number, required: true },
    period: {
      type: String,
      enum: ['monthly', 'weekly', 'yearly'],
      default: 'monthly',
    },
    startDate: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.model('Budget', budgetSchema);
