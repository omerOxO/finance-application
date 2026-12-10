import { Router } from 'express';
import { prisma } from '../config/prisma.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

router.get(
  '/stats/summary',
  asyncHandler(async (req, res) => {
    const [accounts, incomeAgg, expenseAgg] = await Promise.all([
      prisma.account.findMany({ where: { userId: req.userId, isArchived: false } }),
      prisma.transaction.aggregate({
        where: { userId: req.userId, type: 'INCOME', status: 'COMPLETED' },
        _sum: { amount: true },
      }),
      prisma.transaction.aggregate({
        where: { userId: req.userId, type: 'EXPENSE', status: 'COMPLETED' },
        _sum: { amount: true },
      }),
    ]);

    const netWorth = accounts.reduce((acc, a) => acc + Number(a.balance), 0);
    const totalIncome = Number(incomeAgg._sum.amount || 0);
    const totalExpense = Number(expenseAgg._sum.amount || 0);

    res.json({
      netWorth,
      totalIncome,
      totalExpense,
      cashflow: totalIncome - totalExpense,
    });
  }),
);

router.post(
  '/insights/categorize',
  asyncHandler(async (req, res) => {
    const title = String(req.body?.title || '').toLowerCase();
    let suggestion = 'General';
    if (/uber|lyft|taxi|fuel|gas|metro/.test(title)) suggestion = 'Transport';
    else if (/grocery|market|aldi|walmart|food|cafe/.test(title)) {
      suggestion = 'Groceries';
    } else if (/salary|payroll|bonus|dividend/.test(title)) {
      suggestion = 'Salary';
    } else if (/netflix|spotify|gym|subscription/.test(title)) {
      suggestion = 'Subscriptions';
    }
    res.json({ suggestion });
  }),
);

router.get(
  '/insights/forecast',
  asyncHandler(async (req, res) => {
    const txs = await prisma.transaction.findMany({
      where: { userId: req.userId, status: 'COMPLETED' },
      orderBy: { date: 'desc' },
      take: 60,
    });

    const net = txs.reduce((acc, t) => {
      if (t.type === 'INCOME') return acc + Number(t.amount);
      if (t.type === 'EXPENSE') return acc - Number(t.amount);
      return acc;
    }, 0);

    const projectedMonthlyNet = txs.length ? net / 2 : 0;
    res.json({ projectedMonthlyNet });
  }),
);

router.get(
  '/export/json',
  asyncHandler(async (req, res) => {
    const [accounts, transactions, categories, budgets, goals, debts] =
      await Promise.all([
        prisma.account.findMany({ where: { userId: req.userId } }),
        prisma.transaction.findMany({ where: { userId: req.userId } }),
        prisma.category.findMany({ where: { userId: req.userId } }),
        prisma.budget.findMany({ where: { userId: req.userId } }),
        prisma.goal.findMany({ where: { userId: req.userId } }),
        prisma.debt.findMany({ where: { userId: req.userId } }),
      ]);

    res.json({ accounts, transactions, categories, budgets, goals, debts });
  }),
);

router.get(
  '/export/csv',
  asyncHandler(async (req, res) => {
    const txs = await prisma.transaction.findMany({
      where: { userId: req.userId },
      include: { account: true, category: true },
      orderBy: { date: 'desc' },
    });

    const header = 'id,date,type,title,amount,account,category,status\n';
    const rows = txs
      .map(
        (t) =>
          `"${t.id}","${t.date.toISOString()}","${t.type}","${t.title.replace(/"/g, '""')}",${t.amount},"${t.account?.name || ''}","${t.category?.name || ''}","${t.status}"`,
      )
      .join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="finapp-export.csv"');
    res.send(header + rows);
  }),
);

export default router;
