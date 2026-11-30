import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { env } from '../../config/env.js';
import { requireAuth } from '../../middlewares/auth.js';
import { validate } from '../../middlewares/validate.js';
import * as c from './auth.controller.js';
import { changePasswordSchema, loginSchema } from './auth.schema.js';

export const authRouter = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: env.LOGIN_RATE_LIMIT,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).json({
      success: false,
      error: { code: 'TOO_MANY_REQUESTS', message: 'Thử đăng nhập quá nhiều lần, vui lòng thử lại sau 15 phút' },
    });
  },
});

authRouter.post('/login', loginLimiter, validate(loginSchema), c.login);
authRouter.get('/me', requireAuth, c.me);
authRouter.post('/logout', c.logout);
authRouter.put('/change-password', requireAuth, validate(changePasswordSchema), c.changePassword);
