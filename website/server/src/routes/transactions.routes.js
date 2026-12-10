import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError } from '../middleware/errorHandler.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

const txSchema = z.object({
  accountId: z.string().uuid(),
  receivingAccountId: z.string().uuid().optional().nullable(),
  categoryId: z.string().uuid().optional().nullable(),
  type: z.enum(['INCOME', 'EXPENSE', 'TRANSFER']),
  status: z.enum(['COMPLETED', 'PENDING', 'VOIDED']).optional(),
  amount: z.number().positive(),
  receivingAmount: z.number().positive().optional().nullable(),
  title: z.string().min(1).max(200),
  notes: z.string().optional().nullable(),
  date: z.string().datetime().optional(),
  tagIds: z.array(z.string().uuid()).optional(),
});

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { accountId, categoryId, type, search, page = '1', limit = '25' } =
      req.query;
    const take = Math.min(Number(limit) || 25, 100);
    const skip = (Math.max(Number(page) || 1, 1) - 1) * take;

    const where = {
      userId: req.userId,
      ...(accountId ? { accountId: String(accountId) } : {}),
      ...(categoryId ? { categoryId: String(categoryId) } : {}),
      ...(type ? { type: String(type) } : {}),
      ...(search
        ? {
            OR: [
              { title: { contains: String(search), mode: 'insensitive' } },
              { notes: { contains: String(search), mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [transactions, total] = await Promise.all([
      prisma.transaction.findMany({
        where,
        include: {
          account: { select: { id: true, name: true, currencyCode: true } },
          receivingAccount: {
            select: { id: true, name: true, currencyCode: true },
          },
          category: { select: { id: true, name: true, color: true } },
          tags: { include: { tag: true } },
        },
        orderBy: { date: 'desc' },
        skip,
        take,
      }),
      prisma.transaction.count({ where }),
    ]);

    res.json({ transactions, total, page: Number(page) || 1, limit: take });
  }),
);

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const data = txSchema.parse(req.body);
    if (data.type === 'TRANSFER' && !data.receivingAccountId) {
      throw new AppError(
        'receivingAccountId is required for transfers',
        400,
        'INVALID_TRANSFER',
      );
    }

    const tx = await prisma.$transaction(async (db) => {
      const source = await db.account.findFirst({
        where: { id: data.accountId, userId: req.userId },
      });
      if (!source) throw new AppError('Account not found', 404, 'NOT_FOUND');

      if (data.type === 'INCOME') {
        await db.account.update({
          where: { id: source.id },
          data: { balance: { increment: data.amount } },
        });
      } else if (data.type === 'EXPENSE') {
        await db.account.update({
          where: { id: source.id },
          data: { balance: { decrement: data.amount } },
        });
      } else if (data.type === 'TRANSFER') {
        const dest = await db.account.findFirst({
          where: { id: data.receivingAccountId, userId: req.userId },
        });
        if (!dest) {
          throw new AppError('Receiving account not found', 404, 'NOT_FOUND');
        }
        await db.account.update({
          where: { id: source.id },
          data: { balance: { decrement: data.amount } },
        });
        await db.account.update({
          where: { id: dest.id },
          data: {
            balance: { increment: data.receivingAmount ?? data.amount },
          },
        });
      }

      return db.transaction.create({
        data: {
          userId: req.userId,
          accountId: data.accountId,
          receivingAccountId: data.receivingAccountId ?? null,
          categoryId: data.categoryId ?? null,
          type: data.type,
          status: data.status || 'COMPLETED',
          amount: data.amount,
          receivingAmount: data.receivingAmount ?? null,
          title: data.title,
          notes: data.notes ?? null,
          date: data.date ? new Date(data.date) : new Date(),
          tags: data.tagIds?.length
            ? { create: data.tagIds.map((tagId) => ({ tagId })) }
            : undefined,
        },
      });
    });

    res.status(201).json({ transaction: tx });
  }),
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const existing = await prisma.transaction.findFirst({
      where: { id: req.params.id, userId: req.userId },
    });
    if (!existing) {
      throw new AppError('Transaction not found', 404, 'NOT_FOUND');
    }

    await prisma.$transaction(async (db) => {
      if (existing.type === 'INCOME') {
        await db.account.update({
          where: { id: existing.accountId },
          data: { balance: { decrement: existing.amount } },
        });
      } else if (existing.type === 'EXPENSE') {
        await db.account.update({
          where: { id: existing.accountId },
          data: { balance: { increment: existing.amount } },
        });
      } else if (existing.type === 'TRANSFER' && existing.receivingAccountId) {
        await db.account.update({
          where: { id: existing.accountId },
          data: { balance: { increment: existing.amount } },
        });
        await db.account.update({
          where: { id: existing.receivingAccountId },
          data: {
            balance: {
              decrement: existing.receivingAmount ?? existing.amount,
            },
          },
        });
      }
      await db.transaction.delete({ where: { id: existing.id } });
    });

    res.status(204).send();
  }),
);

export default router;
