/* eslint-disable @typescript-eslint/no-explicit-any */
import { Router } from 'express';
import { z, type ZodType } from 'zod';
import type { Model, PopulateOptions } from 'mongoose';
import { requireAuth } from '../../middlewares/auth.js';
import { validate } from '../../middlewares/validate.js';
import { ApiError } from '../../utils/ApiError.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { paginate } from '../../utils/pagination.js';
import { escapeRegex } from '../../utils/regex.js';
import { revalidateWeb } from '../../utils/revalidate.js';
import { created, ok } from '../../utils/response.js';
import { toSlug, uniqueSlug } from '../../utils/slug.js';

export interface CrudOptions {
  model: Model<any>;
  tags: string[]; // tag cần revalidate trên web
  create?: ZodType;
  update?: ZodType;
  searchFields?: string[];
  filterFields?: string[]; // lọc bằng bằng (query ?field=value)
  sort?: Record<string, 1 | -1>;
  select?: string; // select cho danh sách
  populate?: PopulateOptions | (string | PopulateOptions)[];
  slugFrom?: string; // field gốc để sinh slug (name/title)
  statusField?: 'status' | 'isActive';
  disable?: Array<'create' | 'delete'>;
  beforeSave?: (doc: any, body: any, isNew: boolean) => Promise<void> | void;
  beforeDelete?: (doc: any) => Promise<void> | void;
  afterList?: (items: any[]) => Promise<any[]> | any[];
}

const idParam = /^[a-f0-9]{24}$/i;

function coerce(v: unknown) {
  if (v === 'true') return true;
  if (v === 'false') return false;
  return v;
}

/** Chuẩn hoá slug khi client gửi tay; trùng thì 409. */
async function resolveSlug(opts: CrudOptions, body: any, id?: unknown) {
  if (!opts.slugFrom) return;
  if (body.slug) {
    const slug = toSlug(String(body.slug));
    if (!slug) throw ApiError.badRequest('Slug không hợp lệ');
    const dup = await opts.model.exists({ slug, ...(id ? { _id: { $ne: id } } : {}) });
    if (dup) throw ApiError.conflict(`Slug "${slug}" đã tồn tại`);
    body.slug = slug;
  } else if (!id && body[opts.slugFrom]) {
    body.slug = await uniqueSlug(opts.model, String(body[opts.slugFrom]));
  } else {
    delete body.slug;
  }
}

export function crudRouter(opts: CrudOptions): Router {
  const r = Router();
  r.use(requireAuth);
  const touch = () => revalidateWeb(opts.tags);

  const loadDoc = async (id: string) => {
    if (!idParam.test(id)) throw ApiError.notFound();
    const doc = await opts.model.findById(id);
    if (!doc) throw ApiError.notFound('Không tìm thấy dữ liệu');
    return doc;
  };

  r.get(
    '/',
    asyncHandler(async (req, res) => {
      const filter: Record<string, any> = {};
      for (const f of opts.filterFields ?? []) {
        if (req.query[f] !== undefined && req.query[f] !== '') filter[f] = coerce(req.query[f]);
      }
      const q = String(req.query.q ?? '').trim();
      if (q && opts.searchFields?.length) {
        const rx = new RegExp(escapeRegex(q), 'i');
        filter.$or = opts.searchFields.map((f) => ({ [f]: rx }));
      }
      const { items, meta } = await paginate(opts.model, filter, {
        page: req.query.page,
        limit: req.query.limit ?? 20,
        sort: opts.sort ?? { createdAt: -1 },
        select: opts.select,
        populate: opts.populate,
      });
      ok(res, opts.afterList ? await opts.afterList(items) : items, meta);
    }),
  );

  // Phải đặt trước '/:id'
  r.patch(
    '/reorder',
    validate(z.object({ items: z.array(z.object({ id: z.string().regex(idParam), order: z.number() })).min(1) })),
    asyncHandler(async (req, res) => {
      await opts.model.bulkWrite(
        req.body.items.map((i: { id: string; order: number }) => ({
          updateOne: { filter: { _id: i.id }, update: { $set: { order: i.order } } },
        })),
      );
      touch();
      ok(res, { reordered: req.body.items.length });
    }),
  );

  r.get(
    '/:id',
    asyncHandler(async (req, res) => {
      let q = opts.model.findById(req.params.id);
      if (!idParam.test(String(req.params.id))) throw ApiError.notFound();
      if (opts.populate) q = q.populate(opts.populate as PopulateOptions);
      const doc = await q;
      if (!doc) throw ApiError.notFound('Không tìm thấy dữ liệu');
      ok(res, doc);
    }),
  );

  if (!opts.disable?.includes('create')) {
    r.post(
      '/',
      ...(opts.create ? [validate(opts.create)] : []),
      asyncHandler(async (req, res) => {
        const body = { ...req.body };
        await resolveSlug(opts, body);
        const doc = new opts.model(body);
        await opts.beforeSave?.(doc, body, true);
        doc.set(body);
        await doc.save();
        touch();
        created(res, doc);
      }),
    );
  }

  r.put(
    '/:id',
    ...(opts.update ? [validate(opts.update)] : []),
    asyncHandler(async (req, res) => {
      const doc = await loadDoc(String(req.params.id));
      const body = { ...req.body };
      await resolveSlug(opts, body, doc._id);
      await opts.beforeSave?.(doc, body, false);
      doc.set(body);
      await doc.save(); // dùng save() để chạy pre-save hook (vd searchText)
      touch();
      ok(res, doc);
    }),
  );

  if (opts.statusField) {
    const field = opts.statusField;
    r.patch(
      '/:id/status',
      validate(
        z.object({
          [field]: field === 'isActive' ? z.boolean() : z.string().min(1),
        }),
      ),
      asyncHandler(async (req, res) => {
        const doc = await loadDoc(String(req.params.id));
        doc.set(field, req.body[field]);
        await doc.save();
        touch();
        ok(res, doc);
      }),
    );
  }

  if (!opts.disable?.includes('delete')) {
    r.delete(
      '/:id',
      asyncHandler(async (req, res) => {
        const doc = await loadDoc(String(req.params.id));
        await opts.beforeDelete?.(doc);
        await doc.deleteOne();
        touch();
        ok(res, { deleted: true });
      }),
    );
  }

  return r;
}
