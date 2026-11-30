import { Tag } from 'antd';

const MAP: Record<string, { color: string; label: string }> = {
  published: { color: 'green', label: 'Hiển thị' },
  draft: { color: 'default', label: 'Nháp' },
  active: { color: 'green', label: 'Bật' },
  inactive: { color: 'default', label: 'Tắt' },
  new: { color: 'blue', label: 'Mới' },
  contacted: { color: 'orange', label: 'Đã liên hệ' },
  quoted: { color: 'purple', label: 'Đã báo giá' },
  closed: { color: 'green', label: 'Đã chốt' },
  spam: { color: 'red', label: 'Spam' },
  pending: { color: 'gold', label: 'Chờ duyệt' },
  approved: { color: 'green', label: 'Đã duyệt' },
  rejected: { color: 'red', label: 'Từ chối' },
  quote: { color: 'purple', label: 'Báo giá' },
  contact: { color: 'blue', label: 'Liên hệ' },
};

export const STATUS_OPTIONS = (keys: string[]) => keys.map((k) => ({ value: k, label: MAP[k]?.label ?? k }));

export default function StatusTag({ status }: { status?: string | boolean }) {
  const key = typeof status === 'boolean' ? (status ? 'active' : 'inactive') : (status ?? '');
  const m = MAP[key] ?? { color: 'default', label: String(key) };
  return <Tag color={m.color}>{m.label}</Tag>;
}
