import bcrypt from 'bcryptjs';
import { User } from '../../models/User.js';
import { ApiError } from '../../utils/ApiError.js';
import { signToken } from '../../middlewares/auth.js';

export function publicUser(u: { _id: unknown; name: string; email: string; role: string; isActive?: boolean | null }) {
  return { id: String(u._id), name: u.name, email: u.email, role: u.role, isActive: u.isActive };
}

export async function login(email: string, password: string) {
  const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');
  const valid = user && user.isActive && (await bcrypt.compare(password, user.passwordHash));
  if (!user || !valid) throw ApiError.unauthorized('Email hoặc mật khẩu không đúng');
  user.lastLoginAt = new Date();
  await user.save();
  return { token: signToken(String(user._id), user.role), user: publicUser(user) };
}

export async function changePassword(userId: string, current: string, next: string) {
  const user = await User.findById(userId).select('+passwordHash');
  if (!user || !(await bcrypt.compare(current, user.passwordHash))) {
    throw ApiError.badRequest('Mật khẩu hiện tại không đúng');
  }
  user.passwordHash = await bcrypt.hash(next, 10);
  await user.save();
}
