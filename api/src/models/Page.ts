import { Schema, model, InferSchemaType } from 'mongoose';
import { seoSchema } from './common.js';

// Dùng chung cho trang tĩnh và trang chủ (slug 'home') – xem HomeSection
export const sectionSchema = new Schema(
  {
    key: { type: String, required: true },
    type: { type: String, required: true },
    isActive: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
    title: String,
    subtitle: String,
    data: { type: Schema.Types.Mixed, default: {} },
  },
  { _id: false },
);

const pageSchema = new Schema(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true },
    subtitle: String, // dòng mô tả dưới H1
    content: String, // HTML
    sections: [sectionSchema],
    isSystem: { type: Boolean, default: false }, // khoá slug
    status: { type: String, enum: ['draft', 'published'], default: 'published' },
    seo: seoSchema,
  },
  { timestamps: true },
);

export type IPage = InferSchemaType<typeof pageSchema>;
export const Page = model('Page', pageSchema);
