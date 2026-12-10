import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

// Categories
router.get(
  '/categories',
  asyncHandler(async (req, res) => {
    const categories = await prisma.category.findMany({
      where: { userId: req.userId },
      orderBy: { name: 'asc' },
    });
    res.json({ categories });
  }),
);

router.post(
  '/categories',
  asyncHandler(async (req, res) => {
    const data = z
      .object({
        name: z.string().min(1),
        type: z.enum(['INCOME', 'EXPENSE', 'BOTH']).optional(),
        parentId: z.string().uuid().optional().nullable(),
        color: z.string().optional(),
        icon: z.string().optional(),
      })
      .parse(req.body);
    const category = await prisma.category.create({
      data: { ...data, userId: req.userId },
    });
    res.status(201).json({ category });
  }),
);

// Tags
router.get(
  '/tags',
  asyncHandler(async (req, res) => {
    const tags = await prisma.tag.findMany({ where: { userId: req.userId } });
    res.json({ tags });
  }),
);

router.post(
  '/tags',
  asyncHandler(async (req, res) => {
    const data = z
      .object({ name: z.string().min(1), color: z.string().optional() })
      .parse(req.body);
    const tag = await prisma.tag.create({
      data: { ...data, userId: req.userId },
    });
    res.status(201).json({ tag });
  }),
);

// Budgets (with spent/remaining computed)
router.get(
  '/budgets',
  asyncHandler(async (req, res) => {
    const budgets = await prisma.budget.findMany({
      where: { userId: req.userId },
      include: { category: true },
    });

    const enriched = await Promise.all(
      budgets.map(async (b) => {
        const agg = await prisma.transaction.aggregate({
          where: {
            userId: req.userId,
            type: 'EXPENSE',
            status: 'COMPLETED',
            ...(b.categoryId ? { categoryId: b.categoryId } : {}),
            date: { gte: b.startDate },
          },
          _sum: { amount: true },
        });
        const spent = Number(agg._sum.amount || 0);
        const limit = Number(b.limitAmount);
        return {
          ...b,
          spent,
          remaining: limit - spent,
        };
      }),
    );

    res.json({ budgets: enriched });
  }),
);

router.post(
  '/budgets',
  asyncHandler(async (req, res) => {
    const data = z
      .object({
        name: z.string().min(1),
        categoryId: z.string().uuid().optional().nullable(),
        currencyCode: z.string().length(3).optional(),
        limitAmount: z.number().positive(),
        period: z.string().optional(),
      })
      .parse(req.body);
    const budget = await prisma.budget.create({
      data: { ...data, userId: req.userId },
    });
    res.status(201).json({ budget });
  }),
);

// Goals
router.get(
  '/goals',
  asyncHandler(async (req, res) => {
    const goals = await prisma.goal.findMany({ where: { userId: req.userId } });
    res.json({ goals });
  }),
);

router.post(
  '/goals',
  asyncHandler(async (req, res) => {
    const data = z
      .object({
        name: z.string().min(1),
        targetAmount: z.number().positive(),
        currentAmount: z.number().min(0).optional(),
        currencyCode: z.string().length(3).optional(),
        deadline: z.string().datetime().optional().nullable(),
      })
      .parse(req.body);
    const goal = await prisma.goal.create({
      data: {
        ...data,
        deadline: data.deadline ? new Date(data.deadline) : null,
        userId: req.userId,
      },
    });
    res.status(201).json({ goal });
  }),
);

// Debts
router.get(
  '/debts',
  asyncHandler(async (req, res) => {
    const debts = await prisma.debt.findMany({ where: { userId: req.userId } });
    res.json({ debts });
  }),
);

router.post(
  '/debts',
  asyncHandler(async (req, res) => {
    const data = z
      .object({
        personName: z.string().min(1),
        direction: z.enum(['LENT', 'BORROWED']),
        amount: z.number().positive(),
        paidAmount: z.number().min(0).optional(),
        currencyCode: z.string().length(3).optional(),
        dueDate: z.string().datetime().optional().nullable(),
        notes: z.string().optional().nullable(),
      })
      .parse(req.body);
    const debt = await prisma.debt.create({
      data: {
        ...data,
        dueDate: data.dueDate ? new Date(data.dueDate) : null,
        userId: req.userId,
      },
    });
    res.status(201).json({ debt });
  }),
);

// Currencies & Exchange Rates
router.get(
  '/currencies',
  asyncHandler(async (_req, res) => {
    const currencies = await prisma.currency.findMany({
      orderBy: { code: 'asc' },
    });
    res.json({ currencies });
  }),
);

router.get(
  '/exchange-rates',
  asyncHandler(async (req, res) => {
    const rates = await prisma.exchangeRate.findMany({
      where: { userId: req.userId },
      orderBy: { date: 'desc' },
    });
    res.json({ rates });
  }),
);

export default router;
