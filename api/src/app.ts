import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import { apiRouter } from './routes.js';
import path from 'node:path';
import { isDbConnected } from './config/db.js';
import { errorHandler, notFoundHandler } from './middlewares/error.js';

export const app = express();

app.set('trust proxy', 1);
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: env.corsOrigins, credentials: true }));
app.use(compression());
if (env.NODE_ENV !== 'test') app.use(morgan('dev'));
app.use(express.json({ limit: '2mb' }));
app.use(cookieParser());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', db: isDbConnected() ? 'connected' : 'disconnected' });
});

app.use('/api', apiRouter);

app.use(
  '/uploads',
  express.static(path.resolve(env.UPLOAD_DIR), { maxAge: '30d', immutable: true }),
);

app.use(notFoundHandler);
app.use(errorHandler);
