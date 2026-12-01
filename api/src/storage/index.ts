import { env } from '../config/env.js';
import { CloudinaryStorage } from './CloudinaryStorage.js';
import { LocalStorage } from './LocalStorage.js';
import type { StorageDriver } from './StorageDriver.js';

/** Có CLOUDINARY_CLOUD_NAME/API_KEY/API_SECRET → dùng Cloudinary, ngược lại lưu local (dev). */
export const storage: StorageDriver =
  env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET
    ? new CloudinaryStorage({
        cloudName: env.CLOUDINARY_CLOUD_NAME,
        apiKey: env.CLOUDINARY_API_KEY,
        apiSecret: env.CLOUDINARY_API_SECRET,
        folder: env.CLOUDINARY_FOLDER,
      })
    : new LocalStorage(env.UPLOAD_DIR, env.PUBLIC_URL);
