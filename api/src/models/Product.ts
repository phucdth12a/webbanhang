import { Schema, model, InferSchemaType } from 'mongoose';
import { seoSchema, removeDiacritics } from './common.js';

const productSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true },
    sku: String,
    categories: [{ type: Schema.Types.ObjectId, ref: 'Category' }],
    primaryCategory: { type: Schema.Types.ObjectId, ref: 'Category' },
    brand: { type: Schema.Types.ObjectId, ref: 'Brand' },
    shortDescription: String, // HTML
    description: String, // HTML
    specs: [{ label: String, value: String, _id: false }],
    applications: [String],
    images: [{ url: { type: String, required: true }, alt: String, _id: false }],
    price: { type: Number, default: null }, // null = "Liên hệ"
    priceText: { type: String, default: 'Liên hệ' },
    isFeatured: { type: Boolean, default: false },
    related: [{ type: Schema.Types.ObjectId, ref: 'Product' }],
    tags: [String],
    status: { type: String, enum: ['draft', 'published'], default: 'published', index: true },
    order: { type: Number, default: 0 },
    viewCount: { type: Number, default: 0 },
    searchText: { type: String, select: false }, // không dấu, lowercase
    seo: seoSchema,
  },
  { timestamps: true },
);

productSchema.index({ name: 'text', shortDescription: 'text', tags: 'text' });
productSchema.index({ categories: 1, status: 1 });
productSchema.index({ brand: 1, status: 1 });
productSchema.index({ isFeatured: 1, status: 1 });
productSchema.index({ searchText: 1 });

productSchema.pre('save', function () {
  this.searchText = removeDiacritics([this.name, this.sku, ...(this.tags ?? [])].filter(Boolean).join(' '));
});

export type IProduct = InferSchemaType<typeof productSchema>;
export const Product = model('Product', productSchema);
