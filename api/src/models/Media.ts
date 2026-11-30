import { Schema, model, InferSchemaType } from 'mongoose';

const mediaSchema = new Schema(
  {
    filename: { type: String, required: true },
    url: { type: String, required: true },
    key: String, // khoá lưu trữ (StorageDriver)
    webpUrl: String,
    webpKey: String,
    mimeType: String,
    size: Number,
    width: Number,
    height: Number,
    alt: String,
    folder: { type: String, default: '', index: true },
  },
  { timestamps: true },
);

export type IMedia = InferSchemaType<typeof mediaSchema>;
export const Media = model('Media', mediaSchema);
