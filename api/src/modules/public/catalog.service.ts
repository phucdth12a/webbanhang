import { Types } from 'mongoose';
import { Category } from '../../models/Category.js';
import { Product } from '../../models/Product.js';
import { removeDiacritics } from '../../models/common.js';
import { escapeRegex } from '../../utils/regex.js';

export const LIST_SELECT = 'name slug sku images price priceText isFeatured shortDescription primaryCategory brand createdAt';
export const LIST_POPULATE = [
  { path: 'primaryCategory', select: 'name slug' },
  { path: 'brand', select: 'name slug' },
];

/** Danh sách id của category và toàn bộ con cháu. */
export async function subtreeIds(rootId: Types.ObjectId | string): Promise<Types.ObjectId[]> {
  const all = await Category.find({ isActive: true }).select('_id parent').lean();
  const result = [new Types.ObjectId(String(rootId))];
  const queue = [String(rootId)];
  while (queue.length) {
    const cur = queue.shift()!;
    for (const c of all) {
      if (c.parent && String(c.parent) === cur) {
        result.push(c._id as Types.ObjectId);
        queue.push(String(c._id));
      }
    }
  }
  return result;
}

export async function categoriesWithCount() {
  const cats = await Category.find({ isActive: true }).sort({ order: 1, name: 1 }).lean();
  const out = [];
  for (const c of cats) {
    const ids = await subtreeIds(c._id);
    const productCount = await Product.countDocuments({ status: 'published', categories: { $in: ids } });
    out.push({ ...c, id: String(c._id), productCount });
  }
  return out;
}

export async function categoryTree() {
  const flat = await categoriesWithCount();
  const byId = new Map(flat.map((c) => [String(c._id), { ...c, children: [] as unknown[] }]));
  const roots: unknown[] = [];
  for (const c of byId.values()) {
    const parent = c.parent ? byId.get(String(c.parent)) : undefined;
    if (parent) parent.children.push(c);
    else roots.push(c);
  }
  return roots;
}

export function searchRegex(q: string): RegExp {
  return new RegExp(escapeRegex(removeDiacritics(q.trim())));
}
