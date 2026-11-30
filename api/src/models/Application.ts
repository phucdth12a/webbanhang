import { Schema, model, InferSchemaType } from 'mongoose';

const applicationSchema = new Schema(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true }, // dùng làm anchor (#ep-nhua)
    icon: String,
    image: String,
    badge: String, // vd "Giải Pháp 01 · Ngành Bao Bì & Cuộn Màng"
    summary: String,
    content: String, // HTML
    relatedProducts: [{ type: Schema.Types.ObjectId, ref: 'Product' }],
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export type IApplication = InferSchemaType<typeof applicationSchema>;
export const Application = model('Application', applicationSchema);
