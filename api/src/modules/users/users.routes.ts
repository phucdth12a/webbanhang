import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { requireAuth, requireRole } from '../../middlewares/auth.js';
import { validate } from '../../middlewares/validate.js';
import { User } from '../../models/User.js';
import { ApiError } from '../../utils/ApiError.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { paginate } from '../../utils/pagination.js';
import { created, ok } from '../../utils/response.js';
import { createUserSchema, updateUserSchema } from './users.schema.js';

export const usersRouter = Router();
usersRouter.use(requireAuth, requireRole('admin'));

usersRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const filter: Record<string, unknown> = {};
    const q = String(req.query.q ?? '').trim();
    if (q) filter.$or = [{ name: new RegExp(q, 'i') }, { email: new RegExp(q, 'i') }];
    const { items, meta } = await paginate(User, filter, req.query);
    ok(res, items, meta);
  }),
);

usersRouter.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const u = await User.findById(req.params.id);
    if (!u) throw ApiError.notFound('Không tìm thấy người dùng');
    ok(res, u);
  }),
);

usersRouter.post(
  '/',
  validate(createUserSchema),
  asyncHandler(async (req, res) => {
    const { password, ...rest } = req.body;
    const u = await User.create({ ...rest, passwordHash: await bcrypt.hash(password, 10) });
    created(res, u);
  }),
);

usersRouter.put(
  '/:id',
  validate(updateUserSchema),
  asyncHandler(async (req, res) => {
    const { password, ...rest } = req.body;
    if (req.params.id === req.user!.id && (rest.isActive === false || (rest.role && rest.role !== 'admin'))) {
      throw ApiError.badRequest('Không thể tự khoá hoặc hạ quyền chính mình');
    }
    const u = await User.findById(req.params.id);
    if (!u) throw ApiError.notFound('Không tìm thấy người dùng');
    u.set(rest);
    if (password) u.passwordHash = await bcrypt.hash(password, 10);
    await u.save();
    ok(res, u);
  }),
);

usersRouter.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    if (req.params.id === req.user!.id) throw ApiError.badRequest('Không thể xoá chính mình');
    const u = await User.findByIdAndDelete(req.params.id);
    if (!u) throw ApiError.notFound('Không tìm thấy người dùng');
    ok(res, { deleted: true });
  }),
);
