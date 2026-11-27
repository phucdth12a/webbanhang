import { Schema, model, InferSchemaType } from 'mongoose';

export const LEAD_STATUSES = ['new', 'contacted', 'quoted', 'closed', 'spam'] as const;

const leadSchema = new Schema(
  {
    type: { type: String, enum: ['contact', 'quote'], required: true },
    fullName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: String,
    company: String,
    interest: String,
    message: String,
    sourceUrl: String,
    productRef: { type: Schema.Types.ObjectId, ref: 'Product' },
    ip: String,
    userAgent: String,
    status: { type: String, enum: LEAD_STATUSES, default: 'new' },
    note: String, // ghi chú nội bộ
    assignedTo: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true },
);

leadSchema.index({ createdAt: -1 });
leadSchema.index({ type: 1, status: 1, createdAt: -1 });

export type ILead = InferSchemaType<typeof leadSchema>;
export const Lead = model('Lead', leadSchema);
