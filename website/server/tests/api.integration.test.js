import { describe, it, expect, afterAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { prisma } from '../src/config/prisma.js';

describe('FinApp API Integration', () => {
  const app = createApp();
  const suffix = Date.now();
  const emailA = `usera-${suffix}@finapp.test`;
  const emailB = `userb-${suffix}@finapp.test`;
  let tokenA = '';
  let tokenB = '';
  let accA1 = '';
  let accA2 = '';

  afterAll(async () => {
    await prisma.user.deleteMany({
      where: { email: { in: [emailA, emailB] } },
    });
    await prisma.$disconnect();
  });

  it('serves OpenAPI docs and X-Request-Id header', async () => {
    const res = await request(app).get('/api/v1/docs');
    expect(res.status).toBe(200);
    expect(res.body.openapi).toBe('3.0.3');
    expect(res.headers['x-request-id']).toBeTruthy();
  });

  it('registers two users and fetches /me', async () => {
    const resA = await request(app)
      .post('/api/v1/auth/register')
      .send({ name: 'User A', email: emailA, password: 'Password123!' });
    expect(resA.status).toBe(201);
    tokenA = resA.body.accessToken;

    const resB = await request(app)
      .post('/api/v1/auth/register')
      .send({ name: 'User B', email: emailB, password: 'Password123!' });
    expect(resB.status).toBe(201);
    tokenB = resB.body.accessToken;

    const me = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(me.status).toBe(200);
    expect(me.body.user.email).toBe(emailA);
  });

  it('enforces transfer atomicity', async () => {
    const a1 = await request(app)
      .post('/api/v1/accounts')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ name: 'Checking', balance: 1000 });
    const a2 = await request(app)
      .post('/api/v1/accounts')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ name: 'Savings', balance: 200 });

    accA1 = a1.body.account.id;
    accA2 = a2.body.account.id;

    // Valid transfer
    const ok = await request(app)
      .post('/api/v1/transactions')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        accountId: accA1,
        receivingAccountId: accA2,
        type: 'TRANSFER',
        amount: 250,
        title: 'Move to savings',
      });
    expect(ok.status).toBe(201);

    // Failed transfer (non-existent receiving account)
    const fail = await request(app)
      .post('/api/v1/transactions')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        accountId: accA1,
        receivingAccountId: '00000000-0000-0000-0000-000000000000',
        type: 'TRANSFER',
        amount: 100,
        title: 'Should rollback',
      });
    expect(fail.status).toBe(404);

    const list = await request(app)
      .get('/api/v1/accounts')
      .set('Authorization', `Bearer ${tokenA}`);
    const checking = list.body.accounts.find((a) => a.id === accA1);
    const savings = list.body.accounts.find((a) => a.id === accA2);
    expect(Number(checking.balance)).toBe(750);
    expect(Number(savings.balance)).toBe(450);
  });

  it('computes budget spent and remaining accurately', async () => {
    await request(app)
      .post('/api/v1/budgets')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ name: 'Food', limitAmount: 500 });

    await request(app)
      .post('/api/v1/transactions')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        accountId: accA1,
        type: 'EXPENSE',
        amount: 120,
        title: 'Groceries',
      });

    const budgets = await request(app)
      .get('/api/v1/budgets')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(budgets.status).toBe(200);
    expect(budgets.body.budgets[0].spent).toBe(120);
    expect(budgets.body.budgets[0].remaining).toBe(380);
  });

  it('enforces tenant isolation between User A and User B', async () => {
    const listB = await request(app)
      .get('/api/v1/accounts')
      .set('Authorization', `Bearer ${tokenB}`);
    expect(listB.status).toBe(200);
    expect(listB.body.accounts).toHaveLength(0);

    const del = await request(app)
      .delete(`/api/v1/accounts/${accA1}`)
      .set('Authorization', `Bearer ${tokenB}`);
    expect(del.status).toBe(404);
  });
});
