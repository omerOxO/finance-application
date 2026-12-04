import mongoose from 'mongoose';

const accountSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true },
    type: {
      type: String,
      enum: ['checking', 'savings', 'credit', 'investment', 'cash', 'other'],
      default: 'checking',
    },
    currency: { type: String, default: 'USD' },
    balance: { type: Number, default: 0 },
    color: { type: String, default: '#0F3375' },
    icon: { type: String, default: 'wallet' },
    isArchived: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model('Account', accountSchema);
