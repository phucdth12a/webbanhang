import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { connectDb } from '../config/db.js';
import { ensureAdmin } from './admin.js';

await connectDb();
const u = await ensureAdmin(env.ADMIN_EMAIL, env.ADMIN_PASSWORD);
console.log(`Admin ready: ${u.email}`);
await mongoose.disconnect();
