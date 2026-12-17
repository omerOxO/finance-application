import crypto from 'node:crypto';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { env } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import authRoutes from './routes/auth.routes.js';
import accountRoutes from './routes/accounts.routes.js';
import transactionRoutes from './routes/transactions.routes.js';
import resourceRoutes from './routes/resources.routes.js';
import statsRoutes from './routes/stats.routes.js';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.clientUrl,
      credentials: true,
    }),
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());

  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 50,
    standardHeaders: true,
    legacyHeaders: false,
  });

  app.use((req, res, next) => {
    const reqId = req.headers['x-request-id'] || crypto.randomUUID();
    req.requestId = reqId;
    res.setHeader('X-Request-Id', reqId);
    const start = Date.now();
    res.on('finish', () => {
      if (env.nodeEnv !== 'test') {
        console.log(
          JSON.stringify({
            level: 'info',
            method: req.method,
            path: req.originalUrl,
            statusCode: res.statusCode,
            durationMs: Date.now() - start,
            requestId: reqId,
          }),
        );
      }
    });
    next();
  });

  app.get('/api/v1/health', (_req, res) => {
    res.json({ status: 'ok', service: 'finapp-server' });
  });

  app.get('/api/v1/docs', (_req, res) => {
    res.json({
      openapi: '3.0.3',
      info: { title: 'FinApp API', version: '1.0.0' },
      paths: {
        '/api/v1/health': { get: { summary: 'Health check' } },
        '/api/v1/auth/register': { post: { summary: 'Register user' } },
        '/api/v1/auth/login': { post: { summary: 'Login user' } },
        '/api/v1/auth/refresh': { post: { summary: 'Refresh access token' } },
        '/api/v1/accounts': { get: { summary: 'List accounts' }, post: { summary: 'Create account' } },
        '/api/v1/transactions': { get: { summary: 'List transactions' }, post: { summary: 'Create transaction or transfer' } },
        '/api/v1/budgets': { get: { summary: 'List budgets with spent/remaining' }, post: { summary: 'Create budget' } },
        '/api/v1/import/csv': { post: { summary: 'Import transactions from CSV' } },
        '/api/v1/export/csv': { get: { summary: 'Export transactions as CSV' } },
        '/api/v1/export/json': { get: { summary: 'Export all user data as JSON' } },
      },
    });
  });

  app.use('/api/v1/auth', authLimiter, authRoutes);
  app.use('/api/v1/accounts', accountRoutes);
  app.use('/api/v1/transactions', transactionRoutes);
  app.use('/api/v1', resourceRoutes);
  app.use('/api/v1', statsRoutes);

  app.use(errorHandler);
  return app;
}
