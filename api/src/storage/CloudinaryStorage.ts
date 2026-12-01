import crypto from 'node:crypto';
import type { StorageDriver, StoredFile } from './StorageDriver.js';

export interface CloudinaryConfig {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
  /** Thư mục gốc trên Cloudinary, vd "khutinhdien" */
  folder?: string;
}

/** Lưu ảnh lên Cloudinary qua REST API (signed upload), không cần SDK. public_id = key (giữ nguyên đuôi file). */
export class CloudinaryStorage implements StorageDriver {
  constructor(private cfg: CloudinaryConfig) {}

  private publicId(key: string): string {
    return [this.cfg.folder, key].filter(Boolean).join('/');
  }

  private sign(params: Record<string, string>): string {
    const str = Object.keys(params)
      .sort()
      .map((k) => `${k}=${params[k]}`)
      .join('&');
    return crypto.createHash('sha1').update(str + this.cfg.apiSecret).digest('hex');
  }

  private endpoint(action: 'upload' | 'destroy'): string {
    return `https://api.cloudinary.com/v1_1/${this.cfg.cloudName}/image/${action}`;
  }

  urlFor(key: string): string {
    return `https://res.cloudinary.com/${this.cfg.cloudName}/image/upload/${this.publicId(key)}`;
  }

  async save(key: string, data: Buffer): Promise<StoredFile> {
    const params = { public_id: this.publicId(key), overwrite: 'true', timestamp: String(Math.floor(Date.now() / 1000)) };
    const form = new FormData();
    for (const [k, v] of Object.entries(params)) form.append(k, v);
    form.append('api_key', this.cfg.apiKey);
    form.append('signature', this.sign(params));
    form.append('file', new Blob([new Uint8Array(data)]), key.split('/').pop() ?? 'file');

    const res = await fetch(this.endpoint('upload'), { method: 'POST', body: form });
    const json = (await res.json().catch(() => ({}))) as { secure_url?: string; error?: { message?: string } };
    if (!res.ok || !json.secure_url) throw new Error(`Cloudinary upload lỗi: ${json.error?.message ?? res.status}`);
    return { key, url: json.secure_url };
  }

  async remove(key: string): Promise<void> {
    const params = { public_id: this.publicId(key), invalidate: 'true', timestamp: String(Math.floor(Date.now() / 1000)) };
    const body = new URLSearchParams({ ...params, api_key: this.cfg.apiKey, signature: this.sign(params) });
    const res = await fetch(this.endpoint('destroy'), { method: 'POST', body });
    if (!res.ok) throw new Error(`Cloudinary xoá lỗi: ${res.status}`);
  }
}
