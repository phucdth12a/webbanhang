import { z } from 'zod';

export const productsQuerySchema = z.object({
  category: z.string().optional(),
  brand: z.string().optional(),
  featured: z.enum(['true', 'false']).optional(),
  q: z.string().optional(),
  sort: z.enum(['newest', 'name', 'popular']).default('newest'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(12),
});

export const reviewSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5),
  content: z.string().trim().min(1, 'Vui lòng nhập nội dung').max(2000),
  name: z.string().trim().min(1, 'Vui lòng nhập tên').max(100),
  email: z.string().trim().email('Email không hợp lệ'),
});
