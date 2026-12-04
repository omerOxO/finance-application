import express from 'express';
import mongoose from 'mongoose';
import Transaction from '../models/Transaction.js';
import Account from '../models/Account.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();
router.use(protect);

// GET /api/transactions
router.get('/', async (req, res) => {
  try {
    const { accountId, category, type, limit = 50, page = 1 } = req.query;
    const filter = { userId: req.user._id };

    if (accountId) filter.accountId = accountId;
    if (category) filter.category = category;
    if (type) filter.type = type;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const transactions = await Transaction.find(filter)
      .populate('accountId', 'name currency color')
      .populate('destinationAccountId', 'name currency color')
      .sort({ date: -1, createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Transaction.countDocuments(filter);

    res.json({ transactions, total, page: parseInt(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/transactions (ACID session when available)
router.post('/', async (req, res) => {
  const session = await mongoose.startSession();
  try {
    session.startTransaction();

    const { accountId, destinationAccountId, title, amount, type, category, subcategory, date, notes, tags } = req.body;

    if (!accountId || !title || amount === undefined || !type) {
      throw new Error('Please provide accountId, title, amount, and type');
    }

    const numericAmount = Number(amount);

    const transaction = new Transaction({
      userId: req.user._id,
      accountId,
      destinationAccountId: type === 'transfer' ? destinationAccountId : null,
      title,
      amount: numericAmount,
      type,
      category: category || (type === 'transfer' ? 'Transfer' : 'General'),
      subcategory: subcategory || '',
      date: date ? new Date(date) : new Date(),
      notes: notes || '',
      tags: tags || [],
    });

    await transaction.save({ session });

    // Update account balance
    const sourceAccount = await Account.findOne({ _id: accountId, userId: req.user._id }).session(session);
    if (!sourceAccount) throw new Error('Source account not found');

    if (type === 'expense') {
      sourceAccount.balance -= Math.abs(numericAmount);
    } else if (type === 'income') {
      sourceAccount.balance += Math.abs(numericAmount);
    } else if (type === 'transfer') {
      if (!destinationAccountId) throw new Error('Destination account required for transfer');
      const destAccount = await Account.findOne({ _id: destinationAccountId, userId: req.user._id }).session(session);
      if (!destAccount) throw new Error('Destination account not found');

      sourceAccount.balance -= Math.abs(numericAmount);
      destAccount.balance += Math.abs(numericAmount);
      await destAccount.save({ session });
    }

    await sourceAccount.save({ session });

    await session.commitTransaction();
    session.endSession();

    res.status(201).json(transaction);
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    res.status(400).json({ error: err.message });
  }
});

// DELETE /api/transactions/:id
router.delete('/:id', async (req, res) => {
  const session = await mongoose.startSession();
  try {
    session.startTransaction();

    const txn = await Transaction.findOne({ _id: req.params.id, userId: req.user._id }).session(session);
    if (!txn) throw new Error('Transaction not found');

    const sourceAccount = await Account.findOne({ _id: txn.accountId, userId: req.user._id }).session(session);
    if (sourceAccount) {
      if (txn.type === 'expense') sourceAccount.balance += Math.abs(txn.amount);
      if (txn.type === 'income') sourceAccount.balance -= Math.abs(txn.amount);
      if (txn.type === 'transfer' && txn.destinationAccountId) {
        const dest = await Account.findOne({ _id: txn.destinationAccountId, userId: req.user._id }).session(session);
        sourceAccount.balance += Math.abs(txn.amount);
        if (dest) {
          dest.balance -= Math.abs(txn.amount);
          await dest.save({ session });
        }
      }
      await sourceAccount.save({ session });
    }

    await Transaction.deleteOne({ _id: req.params.id }).session(session);

    await session.commitTransaction();
    session.endSession();

    res.json({ message: 'Transaction deleted successfully' });
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    res.status(400).json({ error: err.message });
  }
});

export default router;
