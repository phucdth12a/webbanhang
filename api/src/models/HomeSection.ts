import { Schema, model, InferSchemaType } from 'mongoose';

export const HOME_SECTION_TYPES = [
  'hero_slider',
  'intro',
  'category_grid',
  'cta_band',
  'featured_products',
  'brand_block',
  'applications',
  'faq',
] as const;
export type HomeSectionType = (typeof HOME_SECTION_TYPES)[number];

const homeSectionSchema = new Schema(
  {
    key: { type: String, required: true, unique: true },
    type: { type: String, enum: HOME_SECTION_TYPES, required: true },
    isActive: { type: Boolean, default: true },
    order: { type: Number, default: 0, index: true },
    title: String,
    subtitle: String,
    data: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true },
);

export type IHomeSection = InferSchemaType<typeof homeSectionSchema>;
export const HomeSection = model('HomeSection', homeSectionSchema);
