import { Router } from 'express';
import { authRouter } from './modules/auth/auth.routes.js';
import { leadsRouter } from './modules/leads/leads.routes.js';
import { publicRouter } from './modules/public/public.routes.js';
import { adminRouter } from './modules/admin/admin.routes.js';
import { mediaRouter } from './modules/media/media.routes.js';
import { usersRouter } from './modules/users/users.routes.js';

export const apiRouter = Router();

apiRouter.use('/auth', authRouter);
apiRouter.use('/leads', leadsRouter);
apiRouter.use('/admin/users', usersRouter);
apiRouter.use('/admin/media', mediaRouter);
apiRouter.use('/admin', adminRouter);
apiRouter.use('/', publicRouter);
