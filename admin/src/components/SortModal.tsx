import { useQuery, useQueryClient } from '@tanstack/react-query';
import { App, Modal, Spin } from 'antd';
import { useState } from 'react';
import { apiList, apiPatch, errMsg } from '../api/client';
import SortableRows from './SortableRows';

/* eslint-disable @typescript-eslint/no-explicit-any */
interface Props {
  open: boolean;
  onClose: () => void;
  endpoint: string;
  label: (r: any) => string;
  /** Lọc danh sách cần sắp xếp (vd {parent: id}) – áp dụng phía client trên toàn bộ bản ghi */
  filter?: (r: any) => boolean;
  title?: string;
}

/** Hộp thoại kéo thả đổi thứ tự -> PATCH {endpoint}/reorder. */
export default function SortModal({ open, onClose, endpoint, label, filter, title = 'Sắp xếp thứ tự' }: Props) {
  const { message } = App.useApp();
  const qc = useQueryClient();
  const [order, setOrder] = useState<any[] | null>(null);
  const [saving, setSaving] = useState(false);

  const q = useQuery({ queryKey: [endpoint, 'sort-all'], queryFn: () => apiList(endpoint, { limit: 100 }), enabled: open, gcTime: 0 });
  const base = (q.data?.data ?? []).filter(filter ?? (() => true)).sort((a: any, b: any) => (a.order ?? 0) - (b.order ?? 0));
  const items = order ?? base;

  const close = () => {
    setOrder(null);
    onClose();
  };

  const save = async () => {
    setSaving(true);
    try {
      await apiPatch(`${endpoint}/reorder`, { items: items.map((r: any, i: number) => ({ id: r._id, order: i })) });
      message.success('Đã lưu thứ tự');
      qc.invalidateQueries({ queryKey: [endpoint] });
      close();
    } catch (e) {
      message.error(errMsg(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} title={title} onCancel={close} onOk={save} okText="Lưu thứ tự" cancelText="Huỷ" confirmLoading={saving} destroyOnHidden>
      <Spin spinning={q.isLoading}>
        {items.length ? (
          <SortableRows
            ids={items.map((r: any) => r._id)}
            move={(from, to) => {
              const next = [...items];
              next.splice(to, 0, next.splice(from, 1)[0]);
              setOrder(next);
            }}
            renderRow={(i) => <div style={{ padding: '6px 10px', border: '1px solid #e5edf5', borderRadius: 6, marginBottom: 6 }}>{label(items[i])}</div>}
          />
        ) : (
          <p>Không có mục nào để sắp xếp.</p>
        )}
      </Spin>
    </Modal>
  );
}
