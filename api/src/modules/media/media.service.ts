import crypto from 'node:crypto';
import sharp, { type Metadata } from 'sharp';
import { Media } from '../../models/Media.js';
import { storage } from '../../storage/index.js';
import { ApiError } from '../../utils/ApiError.js';
import { toSlug } from '../../utils/slug.js';

export const MAX_FILE_SIZE = 5 * 1024 * 1024;
export const MAX_WIDTH = 1920;
export const ALLOWED_MIME = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml'];

const EXT: Record<string, string> = { jpeg: 'jpg', png: 'png', webp: 'webp', gif: 'gif', svg: 'svg' };
const MIME: Record<string, string> = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', svg: 'image/svg+xml' };

function isSafeSvg(buf: Buffer): boolean {
  const text = buf.toString('utf8');
  if (!/<svg[\s>]/i.test(text)) return false;
  return !/<script|<foreignObject|\son\w+\s*=|javascript:|<!ENTITY|<iframe/i.test(text);
}

export function cleanFolder(folder: unknown): string {
  return String(folder ?? '')
    .split('/')
    .map((p) => toSlug(p))
    .filter(Boolean)
    .join('/');
}

export async function processUpload(file: Express.Multer.File, folder: string) {
  const original = file.originalname.replace(/\.[^.]+$/, '');
  const base = `${crypto.randomBytes(4).toString('hex')}-${toSlug(Buffer.from(original, 'latin1').toString('utf8')) || 'image'}`.slice(0, 80);
  const now = new Date();
  const dir = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, '0')}`;

  let ext: string;
  let data = file.buffer;
  let width: number | undefined;
  let height: number | undefined;
  let webp: Buffer | undefined;

  if (file.mimetype === 'image/svg+xml') {
    if (!isSafeSvg(data)) throw ApiError.badRequest(`${file.originalname}: SVG không hợp lệ hoặc chứa mã nguy hiểm`);
    ext = 'svg';
  } else {
    // Xác định định dạng thật từ nội dung, không tin mimetype client gửi
    let meta: Metadata;
    try {
      meta = await sharp(data).metadata();
    } catch {
      throw ApiError.badRequest(`${file.originalname}: không phải file ảnh hợp lệ`);
    }
    ext = EXT[meta.format ?? ''];
    if (!ext || ext === 'svg') throw ApiError.badRequest(`${file.originalname}: định dạng không được hỗ trợ`);
    width = meta.width;
    height = meta.height;

    const animated = ext === 'gif' && (meta.pages ?? 1) > 1;
    if (!animated && width && width > MAX_WIDTH) {
      const resized = await sharp(data).rotate().resize({ width: MAX_WIDTH, withoutEnlargement: true }).toBuffer({ resolveWithObject: true });
      data = resized.data;
      width = resized.info.width;
      height = resized.info.height;
    }
    if ((ext === 'jpg' || ext === 'png') && !animated) {
      webp = await sharp(data).rotate().webp({ quality: 80 }).toBuffer();
    }
  }

  const key = [folder, dir, `${base}.${ext}`].filter(Boolean).join('/');
  const saved = await storage.save(key, data);
  let webpSaved;
  if (webp) webpSaved = await storage.save(key.replace(/\.[^.]+$/, '.webp'), webp);

  return Media.create({
    filename: `${base}.${ext}`,
    url: saved.url,
    key: saved.key,
    webpUrl: webpSaved?.url,
    webpKey: webpSaved?.key,
    mimeType: MIME[ext],
    size: data.length,
    width,
    height,
    folder,
    alt: '',
  });
}

export async function removeMedia(id: string) {
  const m = await Media.findById(id);
  if (!m) throw ApiError.notFound('Không tìm thấy file');
  await Promise.all([m.key && storage.remove(m.key), m.webpKey && storage.remove(m.webpKey)]);
  await m.deleteOne();
}
