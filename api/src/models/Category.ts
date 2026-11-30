import { Schema, model, InferSchemaType } from 'mongoose';
import { seoSchema } from './common.js';

const categorySchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true },
    description: String,
    homeSummary: String, // mô tả ngắn hiển thị ở thẻ danh mục trang chủ
    image: String,
    parent: { type: Schema.Types.ObjectId, ref: 'Category', default: null },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    showOnHome: { type: Boolean, default: false },
    seo: seoSchema,
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } },
);

categorySchema.index({ parent: 1, order: 1 });

// productCount: populate bằng Category.find().populate('productCount')
categorySchema.virtual('productCount', {
  ref: 'Product',
  localField: '_id',
  foreignField: 'categories',
  count: true,
});

export type ICategory = InferSchemaType<typeof categorySchema>;
export const Category = model('Category', categorySchema);
