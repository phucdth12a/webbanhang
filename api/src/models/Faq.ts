import { Schema, model, InferSchemaType } from 'mongoose';

const faqSchema = new Schema(
  {
    question: { type: String, required: true },
    answer: { type: String, required: true }, // HTML
    group: { type: String, default: 'home', index: true },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export type IFaq = InferSchemaType<typeof faqSchema>;
export const Faq = model('Faq', faqSchema);
