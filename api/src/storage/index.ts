import { env } from '../config/env.js';
import { LocalStorage } from './LocalStorage.js';
import type { StorageDriver } from './StorageDriver.js';

/** Đổi driver ở đây (S3, Cloudinary...) khi cần. */
export const storage: StorageDriver = new LocalStorage(env.UPLOAD_DIR, env.PUBLIC_URL);
