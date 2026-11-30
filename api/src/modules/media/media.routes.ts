import { Router } from 'express';
import multer from 'multer';
import { z } from 'zod';
import { Media } from '../../models/Media.js';
import { requireAuth } from '../../middlewares/auth.js';
import { validate } from '../../middlewares/validate.js';
import { ApiError } from '../../utils/ApiError.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { paginate } from '../../utils/pagination.js';
import { escapeRegex } from '../../utils/regex.js';
import { created, ok } from '../../utils/response.js';
import { ALLOWED_MIME, MAX_FILE_SIZE, cleanFolder, processUpload, removeMedia } from './media.service.js';

export const mediaRouter = Router();
mediaRouter.use(requireAuth);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE, files: 20 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MIME.includes(file.mimetype)) return cb(null, true);
    cb(ApiError.badRequest(`${file.originalname}: chỉ chấp nhận jpg, png, webp, gif, svg`));
  },
});

// field "files" (nhiều file) hoặc "file"
mediaRouter.post(
  '/',
  upload.fields([{ name: 'files', maxCount: 20 }, { name: 'file', maxCount: 1 }]),
  asyncHandler(async (req, res) => {
    const f = req.files as Record<string, Express.Multer.File[]> | undefined;
    const files = [...(f?.files ?? []), ...(f?.file ?? [])];
    if (!files.length) throw ApiError.badRequest('Chưa chọn file nào');
    const folder = cleanFolder(req.body?.folder ?? req.query.folder);
    const items = [];
    for (const file of files) items.push(await processUpload(file, folder));
    created(res, items);
  }),
);

mediaRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const filter: Record<string, unknown> = {};
    if (req.query.folder !== undefined && req.query.folder !== '') filter.folder = cleanFolder(req.query.folder);
    const q = String(req.query.q ?? '').trim();
    if (q) filter.$or = [{ filename: new RegExp(escapeRegex(q), 'i') }, { alt: new RegExp(escapeRegex(q), 'i') }];
    const { items, meta } = await paginate(Media, filter, { page: req.query.page, limit: req.query.limit ?? 30 });
    ok(res, items, meta);
  }),
);

mediaRouter.get(
  '/folders',
  asyncHandler(async (_req, res) => {
    ok(res, (await Media.distinct('folder')).filter(Boolean).sort());
  }),
);

mediaRouter.put(
  '/:id',
  validate(z.object({ alt: z.string().max(300).optional(), folder: z.string().max(100).optional() })),
  asyncHandler(async (req, res) => {
    const update = { ...req.body };
    if (update.folder !== undefined) update.folder = cleanFolder(update.folder);
    const m = await Media.findByIdAndUpdate(req.params.id, { $set: update }, { new: true });
    if (!m) throw ApiError.notFound('Không tìm thấy file');
    ok(res, m);
  }),
);

mediaRouter.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    await removeMedia(String(req.params.id));
    ok(res, { deleted: true });
  }),
);
