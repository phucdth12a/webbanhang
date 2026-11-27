import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { Lead } from '../../models/Lead.js';
import { Product } from '../../models/Product.js';
import { validate } from '../../middlewares/validate.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { created } from '../../utils/response.js';
import { sendMail } from '../../utils/mailer.js';
import { logger } from '../../utils/logger.js';
import { leadSchema } from './leads.schema.js';

export const leadsRouter = Router();

const limiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).json({
      success: false,
      error: { code: 'TOO_MANY_REQUESTS', message: 'Bạn gửi quá nhanh, vui lòng thử lại sau ít phút' },
    });
  },
});

const esc = (s?: string | null) =>
  (s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

leadsRouter.post(
  '/',
  limiter,
  validate(leadSchema),
  asyncHandler(async (req, res) => {
    const { website, productSlug, ...data } = req.body;
    // Honeypot: bot điền field ẩn -> giả vờ thành công nhưng không lưu
    if (website) return created(res, { received: true });

    let productRef = data.productRef;
    if (!productRef && productSlug) {
      productRef = String((await Product.findOne({ slug: productSlug }).select('_id').lean())?._id ?? '') || undefined;
    }

    const lead = await Lead.create({
      ...data,
      productRef,
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    });

    // không await: lỗi email không được làm fail request
    void sendMail({
      subject: `[${lead.type === 'quote' ? 'Báo giá' : 'Liên hệ'}] ${lead.fullName} - ${lead.phone}`,
      html: `<p><b>Họ tên:</b> ${esc(lead.fullName)}</p><p><b>SĐT:</b> ${esc(lead.phone)}</p>
        <p><b>Email:</b> ${esc(lead.email)}</p><p><b>Công ty:</b> ${esc(lead.company)}</p>
        <p><b>Quan tâm:</b> ${esc(lead.interest)}</p><p><b>Nội dung:</b> ${esc(lead.message)}</p>
        <p><b>Nguồn:</b> ${esc(lead.sourceUrl)}</p>`,
    }).catch((e) => logger.error(e));

    created(res, { received: true, id: String(lead._id) });
  }),
);
