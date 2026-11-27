import { Schema, model, InferSchemaType } from 'mongoose';

const redirectSchema = new Schema(
  {
    from: { type: String, required: true, unique: true },
    to: { type: String, required: true },
    code: { type: Number, enum: [301, 302], default: 301 },
  },
  { timestamps: true },
);

export type IRedirect = InferSchemaType<typeof redirectSchema>;
export const Redirect = model('Redirect', redirectSchema);
