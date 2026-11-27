import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';

/** Tạo admin mặc định từ ADMIN_EMAIL / ADMIN_PASSWORD nếu chưa tồn tại. */
export async function ensureAdmin(email?: string, password?: string) {
  if (!email || !password) throw new Error('Thiếu ADMIN_EMAIL / ADMIN_PASSWORD');
  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) return existing;
  return User.create({
    name: 'Administrator',
    email,
    passwordHash: await bcrypt.hash(password, 10),
    role: 'admin',
  });
}
