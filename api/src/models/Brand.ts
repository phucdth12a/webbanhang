import { Schema, model, InferSchemaType } from 'mongoose';

const brandSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true },
    logo: String,
    country: String,
    description: String,
    showOnHome: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export type IBrand = InferSchemaType<typeof brandSchema>;
export const Brand = model('Brand', brandSchema);
