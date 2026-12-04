import express from 'express';
import Account from '../models/Account.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();
router.use(protect);

// GET /api/accounts
router.get('/', async (req, res) => {
  try {
    const accounts = await Account.find({ userId: req.user._id, isArchived: false }).sort({ createdAt: -1 });
    res.json(accounts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/accounts
router.post('/', async (req, res) => {
  try {
    const { name, type, currency, balance, color, icon } = req.body;
    const account = await Account.create({
      userId: req.user._id,
      name,
      type: type || 'checking',
      currency: currency || req.user.preferredCurrency || 'USD',
      balance: balance || 0,
      color: color || '#0F3375',
      icon: icon || 'wallet',
    });
    res.status(201).json(account);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PUT /api/accounts/:id
router.put('/:id', async (req, res) => {
  try {
    const account = await Account.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      req.body,
      { new: true }
    );
    if (!account) return res.status(404).json({ error: 'Account not found' });
    res.json(account);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE /api/accounts/:id
router.delete('/:id', async (req, res) => {
  try {
    const account = await Account.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { isArchived: true },
      { new: true }
    );
    if (!account) return res.status(404).json({ error: 'Account not found' });
    res.json({ message: 'Account archived successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
