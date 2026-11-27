import { Schema, model, InferSchemaType } from 'mongoose';

const bannerSchema = new Schema(
  {
    title: { type: String, required: true },
    badge: String,
    description: String,
    image: String,
    imageMobile: String,
    buttons: [
      {
        label: { type: String, required: true },
        url: { type: String, required: true },
        style: { type: String, enum: ['primary', 'outline'], default: 'primary' },
        _id: false,
      },
    ],
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export type IBanner = InferSchemaType<typeof bannerSchema>;
export const Banner = model('Banner', bannerSchema);
