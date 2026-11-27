import { Schema, model, InferSchemaType } from 'mongoose';

// Menu lồng cấp: children dùng cùng schema (đệ quy)
const menuItemSchema = new Schema({
  label: { type: String, required: true },
  url: String,
  type: { type: String, enum: ['link', 'category', 'page'], default: 'link' },
  refId: Schema.Types.ObjectId,
  isButton: { type: Boolean, default: false },
  order: { type: Number, default: 0 },
});
menuItemSchema.add({ children: [menuItemSchema] });

const menuSchema = new Schema(
  {
    location: { type: String, enum: ['header', 'footer'], required: true, unique: true },
    items: [menuItemSchema],
  },
  { timestamps: true },
);

export type IMenu = InferSchemaType<typeof menuSchema>;
export const Menu = model('Menu', menuSchema);
