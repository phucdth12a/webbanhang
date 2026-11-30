import { InboxOutlined } from '@ant-design/icons';
import { App, Empty, Input, Modal, Pagination, Select, Spin, Upload } from 'antd';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { api, apiGet, apiList, errMsg } from '../api/client';

export interface MediaItem {
  _id: string;
  url: string;
  filename: string;
  alt?: string;
  width?: number;
  height?: number;
  folder?: string;
}

interface Props {
  open: boolean;
  onClose: () => void;
  onSelect: (items: MediaItem[]) => void;
  multiple?: boolean;
}

/** Hộp thoại chọn ảnh từ Thư viện (kèm upload nhanh). */
export default function MediaLibrary({ open, onClose, onSelect, multiple }: Props) {
  const { message } = App.useApp();
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [q, setQ] = useState('');
  const [folder, setFolder] = useState<string>('');
  const [picked, setPicked] = useState<MediaItem[]>([]);

  const params = { page, limit: 18, q: q || undefined, folder: folder || undefined };
  const list = useQuery({ queryKey: ['media', params], queryFn: () => apiList<MediaItem>('/admin/media', params), enabled: open });
  const folders = useQuery({ queryKey: ['media-folders'], queryFn: () => apiGet<string[]>('/admin/media/folders'), enabled: open });

  const toggle = (m: MediaItem) => {
    if (!multiple) return setPicked([m]);
    setPicked((p) => (p.some((x) => x._id === m._id) ? p.filter((x) => x._id !== m._id) : [...p, m]));
  };

  const close = () => {
    setPicked([]);
    onClose();
  };

  return (
    <Modal open={open} onCancel={close} width={900} title="Thư viện ảnh" okText={`Chọn${picked.length ? ` (${picked.length})` : ''}`} cancelText="Huỷ" okButtonProps={{ disabled: !picked.length }} onOk={() => { onSelect(picked); close(); }} destroyOnHidden>
      <Upload.Dragger
        multiple
        showUploadList={false}
        accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
        style={{ marginBottom: 12 }}
        customRequest={async ({ file, onSuccess, onError }) => {
          const fd = new FormData();
          fd.append('files', file as File);
          if (folder) fd.append('folder', folder);
          try {
            const res = await api.post('/admin/media', fd);
            qc.invalidateQueries({ queryKey: ['media'] });
            qc.invalidateQueries({ queryKey: ['media-folders'] });
            onSuccess?.(res.data);
          } catch (e) {
            message.error(errMsg(e));
            onError?.(e as Error);
          }
        }}
      >
        <p className="ant-upload-drag-icon"><InboxOutlined /></p>
        <p>Kéo thả ảnh vào đây hoặc bấm để chọn (jpg, png, webp, gif, svg – tối đa 5MB)</p>
      </Upload.Dragger>

      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        <Input.Search placeholder="Tìm theo tên / alt" allowClear onSearch={(v) => { setQ(v); setPage(1); }} style={{ flex: 1 }} />
        <Select value={folder} onChange={(v) => { setFolder(v); setPage(1); }} style={{ width: 180 }} options={[{ value: '', label: 'Tất cả thư mục' }, ...(folders.data ?? []).map((f) => ({ value: f, label: f }))]} />
      </div>

      <Spin spinning={list.isFetching}>
        {list.data?.data.length ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(120px,1fr))', gap: 10 }}>
            {list.data.data.map((m) => {
              const sel = picked.some((x) => x._id === m._id);
              return (
                <button key={m._id} type="button" onClick={() => toggle(m)} title={m.filename} style={{ padding: 0, border: `3px solid ${sel ? '#155BB8' : 'transparent'}`, borderRadius: 8, overflow: 'hidden', cursor: 'pointer', background: '#f5f5f5', aspectRatio: '1' }}>
                  <img src={m.url} alt={m.alt || m.filename} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                </button>
              );
            })}
          </div>
        ) : (
          <Empty description="Chưa có ảnh" />
        )}
      </Spin>
      <Pagination style={{ marginTop: 12, textAlign: 'right' }} current={page} pageSize={18} total={list.data?.meta.total ?? 0} onChange={setPage} showSizeChanger={false} size="small" />
    </Modal>
  );
}
