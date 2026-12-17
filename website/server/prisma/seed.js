import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const currencies = [
    { code: 'USD', name: 'US Dollar', symbol: '$' },
    { code: 'EUR', name: 'Euro', symbol: '€' },
    { code: 'GBP', name: 'British Pound', symbol: '£' },
    { code: 'INR', name: 'Indian Rupee', symbol: '₹' },
  ];

  for (const c of currencies) {
    await prisma.currency.upsert({
      where: { code: c.code },
      update: {},
      create: c,
    });
  }

  const passwordHash = await bcrypt.hash('DemoPass123!', 10);
  const user = await prisma.user.upsert({
    where: { email: 'demo@finapp.local' },
    update: {},
    create: {
      email: 'demo@finapp.local',
      passwordHash,
      name: 'Demo User',
      baseCurrency: 'USD',
      settings: { create: { theme: 'dark', language: 'en' } },
    },
  });

  const existingAccounts = await prisma.account.count({
    where: { userId: user.id },
  });
  if (existingAccounts > 0) return;

  const checking = await prisma.account.create({
    data: {
      userId: user.id,
      name: 'Main Checking',
      type: 'NORMAL',
      currencyCode: 'USD',
      balance: 4250.0,
      color: '#FFE733',
    },
  });

  const savings = await prisma.account.create({
    data: {
      userId: user.id,
      name: 'High-Yield Savings',
      type: 'SAVING',
      currencyCode: 'USD',
      balance: 12800.0,
      color: '#6366F1',
    },
  });

  const groceries = await prisma.category.create({
    data: { userId: user.id, name: 'Groceries', type: 'EXPENSE', color: '#22C55E' },
  });
  const salary = await prisma.category.create({
    data: { userId: user.id, name: 'Salary', type: 'INCOME', color: '#FFE733' },
  });

  await prisma.transaction.createMany({
    data: [
      {
        userId: user.id,
        accountId: checking.id,
        categoryId: salary.id,
        type: 'INCOME',
        amount: 3500.0,
        title: 'Monthly Payroll',
        date: new Date(),
      },
      {
        userId: user.id,
        accountId: checking.id,
        categoryId: groceries.id,
        type: 'EXPENSE',
        amount: 142.5,
        title: 'Supermarket Run',
        date: new Date(),
      },
      {
        userId: user.id,
        accountId: checking.id,
        receivingAccountId: savings.id,
        type: 'TRANSFER',
        amount: 500.0,
        receivingAmount: 500.0,
        title: 'Monthly Savings Transfer',
        date: new Date(),
      },
    ],
  });

  await prisma.budget.create({
    data: {
      userId: user.id,
      categoryId: groceries.id,
      currencyCode: 'USD',
      name: 'Monthly Groceries',
      limitAmount: 600.0,
      period: 'MONTHLY',
    },
  });

  await prisma.goal.create({
    data: {
      userId: user.id,
      currencyCode: 'USD',
      name: 'Emergency Fund',
      targetAmount: 20000.0,
      currentAmount: 12800.0,
    },
  });

  await prisma.debt.create({
    data: {
      userId: user.id,
      currencyCode: 'USD',
      personName: 'Alex',
      direction: 'LENT',
      amount: 250.0,
      paidAmount: 100.0,
      notes: 'Dinner split',
    },
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
