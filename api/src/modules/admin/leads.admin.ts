/* eslint-disable @typescript-eslint/no-explicit-any */
import { Router } from 'express';
import { Lead } from '../../models/Lead.js';
import { requireAuth } from '../../middlewares/auth.js';
import { validate } from '../../middlewares/validate.js';
import { ApiError } from '../../utils/ApiError.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { paginate } from '../../utils/pagination.js';
import { escapeRegex } from '../../utils/regex.js';
import { ok } from '../../utils/response.js';
import { leadUpdate } from './admin.schema.js';

export const leadsAdminRouter = Router();
leadsAdminRouter.use(requireAuth);

function buildFilter(query: Record<string, any>) {
  const f: Record<string, any> = {};
  if (query.type) f.type = query.type;
  if (query.status) f.status = query.status;
  if (query.from || query.to) {
    f.createdAt = {};
    if (query.from) f.createdAt.$gte = new Date(query.from);
    if (query.to) {
      const to = new Date(query.to);
      if (/^\d{4}-\d{2}-\d{2}$/.test(String(query.to))) to.setUTCHours(23, 59, 59, 999);
      f.createdAt.$lte = to;
    }
  }
  const q = String(query.q ?? '').trim();
  if (q) {
    const rx = new RegExp(escapeRegex(q), 'i');
    f.$or = [{ fullName: rx }, { phone: rx }, { email: rx }, { company: rx }];
  }
  return f;
}

const populate = [
  { path: 'productRef', select: 'name slug' },
  { path: 'assignedTo', select: 'name email' },
];

const csvCell = (v: unknown) => {
  let s = v instanceof Date ? v.toISOString() : String(v ?? '');
  if (/^[=+\-@]/.test(s)) s = `'${s}`; // chống CSV injection
  return `"${s.replace(/"/g, '""')}"`;
};

leadsAdminRouter.get(
  '/export',
  asyncHandler(async (req, res) => {
    const leads = await Lead.find(buildFilter(req.query as any)).sort({ createdAt: -1 }).limit(10000).populate('productRef', 'name').lean();
    const head = ['Thời gian', 'Loại', 'Họ tên', 'SĐT', 'Email', 'Công ty', 'Quan tâm', 'Sản phẩm', 'Nội dung', 'Trạng thái', 'Ghi chú', 'Nguồn'];
    const rows = leads.map((l: any) =>
      [l.createdAt, l.type === 'quote' ? 'Báo giá' : 'Liên hệ', l.fullName, l.phone, l.email, l.company, l.interest, l.productRef?.name, l.message, l.status, l.note, l.sourceUrl]
        .map(csvCell).join(','),
    );
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="leads-${new Date().toISOString().slice(0, 10)}.csv"`);
    res.send('﻿' + [head.map(csvCell).join(','), ...rows].join('\r\n'));
  }),
);

leadsAdminRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const { items, meta } = await paginate(Lead, buildFilter(req.query as any), {
      page: req.query.page, limit: req.query.limit ?? 20, populate,
    });
    ok(res, items, meta);
  }),
);

leadsAdminRouter.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const lead = await Lead.findById(req.params.id).populate(populate);
    if (!lead) throw ApiError.notFound('Không tìm thấy lead');
    ok(res, lead);
  }),
);

leadsAdminRouter.put(
  '/:id',
  validate(leadUpdate),
  asyncHandler(async (req, res) => {
    const lead = await Lead.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true, runValidators: true }).populate(populate);
    if (!lead) throw ApiError.notFound('Không tìm thấy lead');
    ok(res, lead);
  }),
);

leadsAdminRouter.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    if (!(await Lead.findByIdAndDelete(req.params.id))) throw ApiError.notFound('Không tìm thấy lead');
    ok(res, { deleted: true });
  }),
);
