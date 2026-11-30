import fs from 'node:fs/promises';
import path from 'node:path';
import type { StorageDriver, StoredFile } from './StorageDriver.js';

export class LocalStorage implements StorageDriver {
  private root: string;

  constructor(
    uploadDir: string,
    private publicUrl: string,
  ) {
    this.root = path.resolve(uploadDir);
  }

  private resolve(key: string): string {
    const full = path.resolve(this.root, key);
    if (full !== this.root && !full.startsWith(this.root + path.sep)) throw new Error('Invalid storage key');
    return full;
  }

  urlFor(key: string): string {
    return `${this.publicUrl.replace(/\/$/, '')}/uploads/${key.split(path.sep).join('/')}`;
  }

  async save(key: string, data: Buffer): Promise<StoredFile> {
    const full = this.resolve(key);
    await fs.mkdir(path.dirname(full), { recursive: true });
    await fs.writeFile(full, data);
    return { key, url: this.urlFor(key) };
  }

  async remove(key: string): Promise<void> {
    await fs.rm(this.resolve(key), { force: true });
  }
}
