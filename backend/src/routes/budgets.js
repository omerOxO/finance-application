import express from 'express';
import Budget from '../models/Budget.js';
import Transaction from '../models/Transaction.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();
router.use(protect);

// GET /api/budgets
router.get('/', async (req, res) => {
  try {
    const budgets = await Budget.find({ userId: req.user._id });

    // Calculate current spending for each budget
    const now = new Date();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const budgetsWithProgress = await Promise.all(
      budgets.map(async (b) => {
        const spentAgg = await Transaction.aggregate([
          {
            $match: {
              userId: req.user._id,
              category: b.category,
              type: 'expense',
              date: { $gte: firstDayOfMonth },
            },
          },
          { $group: { _id: null, totalSpent: { $sum: '$amount' } } },
        ]);

        const spent = spentAgg[0] ? Math.abs(spentAgg[0].totalSpent) : 0;
        return {
          ...b.toObject(),
          spent,
          remaining: Math.max(0, b.limitAmount - spent),
          percentage: Math.min(100, Math.round((spent / b.limitAmount) * 100)),
        };
      })
    );

    res.json(budgetsWithProgress);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/budgets
router.post('/', async (req, res) => {
  try {
    const { name, category, limitAmount, period } = req.body;
    const budget = await Budget.create({
      userId: req.user._id,
      name,
      category,
      limitAmount: Number(limitAmount),
      period: period || 'monthly',
    });
    res.status(201).json(budget);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE /api/budgets/:id
router.delete('/:id', async (req, res) => {
  try {
    const budget = await Budget.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!budget) return res.status(404).json({ error: 'Budget not found' });
    res.json({ message: 'Budget deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
