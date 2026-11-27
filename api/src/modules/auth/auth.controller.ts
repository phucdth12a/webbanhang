import type { CookieOptions } from 'express';
import { env } from '../../config/env.js';
import { COOKIE_NAME } from '../../middlewares/auth.js';
import { User } from '../../models/User.js';
import { ApiError } from '../../utils/ApiError.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { ok } from '../../utils/response.js';
import * as service from './auth.service.js';

const cookieOpts: CookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: env.NODE_ENV === 'production',
  maxAge: 7 * 24 * 3600 * 1000,
};

export const login = asyncHandler(async (req, res) => {
  const { token, user } = await service.login(req.body.email, req.body.password);
  res.cookie(COOKIE_NAME, token, cookieOpts);
  ok(res, { token, user });
});

export const me = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user!.id);
  if (!user) throw ApiError.unauthorized();
  ok(res, service.publicUser(user));
});

export const logout = asyncHandler(async (_req, res) => {
  res.clearCookie(COOKIE_NAME, { ...cookieOpts, maxAge: undefined });
  ok(res, { loggedOut: true });
});

export const changePassword = asyncHandler(async (req, res) => {
  await service.changePassword(req.user!.id, req.body.currentPassword, req.body.newPassword);
  ok(res, { changed: true });
});
