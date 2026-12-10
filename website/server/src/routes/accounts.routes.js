import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError } from '../middleware/errorHandler.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

const accountSchema = z.object({
  name: z.string().min(1).max(100),
  type: z.enum(['NORMAL', 'SAVING', 'INVESTMENT', 'CREDIT_CARD']).optional(),
  currencyCode: z.string().length(3).optional(),
  balance: z.number().optional(),
  color: z.string().optional(),
  icon: z.string().optional(),
  isArchived: z.boolean().optional(),
});

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const accounts = await prisma.account.findMany({
      where: { userId: req.userId },
      orderBy: { createdAt: 'asc' },
    });
    res.json({ accounts });
  }),
);

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const data = accountSchema.parse(req.body);
    const account = await prisma.account.create({
      data: { ...data, userId: req.userId },
    });
    res.status(201).json({ account });
  }),
);

router.patch(
  '/:id',
  asyncHandler(async (req, res) => {
    const data = accountSchema.partial().parse(req.body);
    const existing = await prisma.account.findFirst({
      where: { id: req.params.id, userId: req.userId },
    });
    if (!existing) throw new AppError('Account not found', 404, 'NOT_FOUND');

    const account = await prisma.account.update({
      where: { id: existing.id },
      data,
    });
    res.json({ account });
  }),
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const existing = await prisma.account.findFirst({
      where: { id: req.params.id, userId: req.userId },
    });
    if (!existing) throw new AppError('Account not found', 404, 'NOT_FOUND');

    await prisma.account.delete({ where: { id: existing.id } });
    res.status(204).send();
  }),
);

export default router;
