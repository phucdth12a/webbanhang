import { Router } from 'express';
import { Category } from '../../models/Category.js';
import { Lead } from '../../models/Lead.js';
import { Product } from '../../models/Product.js';
import { Review } from '../../models/Review.js';
import { requireAuth } from '../../middlewares/auth.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { ok } from '../../utils/response.js';

export const dashboardRouter = Router();
dashboardRouter.use(requireAuth);

const TZ = 'Asia/Ho_Chi_Minh';

dashboardRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    const now = Date.now();
    const startOfToday = new Date(new Date().toLocaleString('en-US', { timeZone: TZ }));
    startOfToday.setHours(0, 0, 0, 0);
    // quy đổi 00:00 giờ VN về thời điểm UTC tương ứng
    const offset = new Date().getTime() - new Date(new Date().toLocaleString('en-US', { timeZone: TZ })).getTime();
    const todayStart = new Date(startOfToday.getTime() + offset);
    const daysAgo = (n: number) => new Date(now - n * 86400000);

    const [totalProducts, totalCategories, leadsToday, leads7d, leads30d, newLeads, pendingReviews, byDay, latestLeads, topProducts] =
      await Promise.all([
        Product.countDocuments(),
        Category.countDocuments(),
        Lead.countDocuments({ createdAt: { $gte: todayStart } }),
        Lead.countDocuments({ createdAt: { $gte: daysAgo(7) } }),
        Lead.countDocuments({ createdAt: { $gte: daysAgo(30) } }),
        Lead.countDocuments({ status: 'new' }),
        Review.countDocuments({ status: 'pending' }),
        Lead.aggregate([
          { $match: { createdAt: { $gte: daysAgo(30) } } },
          { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: TZ } }, count: { $sum: 1 } } },
          { $sort: { _id: 1 } },
        ]),
        Lead.find().sort({ createdAt: -1 }).limit(10).populate('productRef', 'name slug').lean(),
        Product.find().sort({ viewCount: -1 }).limit(5).select('name slug viewCount images').lean(),
      ]);

    // điền đủ 30 ngày (ngày không có lead = 0)
    const map = new Map(byDay.map((d) => [d._id as string, d.count as number]));
    const leadsByDay = Array.from({ length: 30 }, (_, i) => {
      const date = new Date(now - (29 - i) * 86400000).toLocaleDateString('en-CA', { timeZone: TZ });
      return { date, count: map.get(date) ?? 0 };
    });

    ok(res, {
      totalProducts, totalCategories, leadsToday, leads7d, leads30d, newLeads, pendingReviews, leadsByDay, latestLeads, topProducts,
    });
  }),
);
