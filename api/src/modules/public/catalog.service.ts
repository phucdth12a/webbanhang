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
  // 2 query thay vì 2 query/danh mục: tính cây con và đếm sản phẩm (distinct) trong bộ nhớ
  const [cats, products] = await Promise.all([
    Category.find({ isActive: true }).sort({ order: 1, name: 1 }).lean(),
    Product.find({ status: 'published' }).select('categories').lean(),
  ]);
  const children = new Map<string, string[]>();
  for (const c of cats) {
    if (c.parent) children.set(String(c.parent), [...(children.get(String(c.parent)) ?? []), String(c._id)]);
  }
  const subtree = (rootId: string) => {
    const ids = new Set<string>([rootId]);
    const queue = [rootId];
    while (queue.length) for (const k of children.get(queue.shift()!) ?? []) if (!ids.has(k)) (ids.add(k), queue.push(k));
    return ids;
  };
  return cats.map((c) => {
    const ids = subtree(String(c._id));
    const productCount = products.filter((p) => (p.categories ?? []).some((cid) => ids.has(String(cid)))).length;
    return { ...c, id: String(c._id), productCount };
  });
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
