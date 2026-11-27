import { z } from 'zod';

export const VN_PHONE = /^(0|\+84)(3|5|7|8|9)\d{8}$/;

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => v || undefined);

export const leadSchema = z.object({
  type: z.enum(['contact', 'quote']).default('contact'),
  fullName: z.string().trim().min(1, 'Vui lòng nhập họ tên').max(100),
  phone: z
    .string()
    .trim()
    .regex(VN_PHONE, 'Số điện thoại không hợp lệ')
    .transform((v) => v.replace(/^\+84/, '0')),
  email: z
    .string()
    .trim()
    .max(200)
    .optional()
    .refine((v) => !v || z.string().email().safeParse(v).success, 'Email không hợp lệ')
    .transform((v) => v || undefined),
  company: optionalText(200),
  interest: optionalText(200),
  message: optionalText(3000),
  sourceUrl: optionalText(500),
  productRef: z
    .string()
    .regex(/^[a-f0-9]{24}$/i)
    .optional(),
  productSlug: optionalText(200),
  website: z.string().optional(), // honeypot
});
