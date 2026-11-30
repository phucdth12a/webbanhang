import { CopyOutlined, DeleteOutlined, EditOutlined, InboxOutlined } from '@ant-design/icons';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { App, Button, Card, Empty, Form, Input, Modal, Pagination, Select, Space, Spin, Upload } from 'antd';
import { useState } from 'react';
import { api, apiDelete, apiGet, apiList, apiPut, errMsg } from '../api/client';
import type { MediaItem } from '../components/MediaLibrary';

export default function MediaPage() {
  const { message, modal } = App.useApp();
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [q, setQ] = useState('');
  const [folder, setFolder] = useState('');
  const [uploadFolder, setUploadFolder] = useState('');
  const [edit, setEdit] = useState<MediaItem | null>(null);
  const [form] = Form.useForm();

  const params = { page, limit: 24, q: q || undefined, folder: folder || undefined };
  const list = useQuery({ queryKey: ['media', params], queryFn: () => apiList<MediaItem>('/admin/media', params) });
  const folders = useQuery({ queryKey: ['media-folders'], queryFn: () => apiGet<string[]>('/admin/media/folders') });
  const refresh = () => { qc.invalidateQueries({ queryKey: ['media'] }); qc.invalidateQueries({ queryKey: ['media-folders'] }); };

  const copy = async (url: string) => {
    try { await navigator.clipboard.writeText(url); message.success('Đã copy URL'); } catch { message.info(url); }
  };

  const remove = (m: MediaItem) =>
    modal.confirm({
      title: 'Xoá ảnh này?', content: 'File và bản ghi sẽ bị xoá vĩnh viễn. Nếu ảnh đang được dùng, nơi đó sẽ bị mất ảnh.', okText: 'Xoá', cancelText: 'Huỷ', okButtonProps: { danger: true },
      onOk: async () => { try { await apiDelete(`/admin/media/${m._id}`); message.success('Đã xoá'); refresh(); } catch (e) { message.error(errMsg(e)); } },
    });

  const saveEdit = async (v: { alt?: string; folder?: string }) => {
    try { await apiPut(`/admin/media/${edit!._id}`, v); message.success('Đã lưu'); setEdit(null); refresh(); } catch (e) { message.error(errMsg(e)); }
  };

  return (
    <div>
      <h2 style={{ marginTop: 0 }}>Thư viện ảnh</h2>
      <Space style={{ marginBottom: 12 }} wrap>
        <span>Tải lên vào thư mục:</span>
        <Input placeholder="(gốc)" value={uploadFolder} onChange={(e) => setUploadFolder(e.target.value)} style={{ width: 180 }} />
      </Space>
      <Upload.Dragger
        multiple showUploadList={false} accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml" style={{ marginBottom: 16 }}
        customRequest={async ({ file, onSuccess, onError }) => {
          const fd = new FormData();
          if (uploadFolder) fd.append('folder', uploadFolder);
          fd.append('files', file as File);
          try { const res = await api.post('/admin/media', fd); refresh(); onSuccess?.(res.data); } catch (e) { message.error(errMsg(e)); onError?.(e as Error); }
        }}
      >
        <p className="ant-upload-drag-icon"><InboxOutlined /></p>
        <p>Kéo thả nhiều ảnh vào đây hoặc bấm để chọn</p>
        <p style={{ color: '#888', fontSize: 12 }}>jpg, png, webp, gif, svg — tối đa 5MB/ảnh. Ảnh rộng &gt; 1920px sẽ tự thu nhỏ, tự tạo bản webp.</p>
      </Upload.Dragger>

      <Space style={{ marginBottom: 16 }} wrap>
        <Input.Search placeholder="Tìm theo tên / alt" allowClear onSearch={(v) => { setQ(v); setPage(1); }} style={{ width: 280 }} />
        <Select value={folder} onChange={(v) => { setFolder(v); setPage(1); }} style={{ width: 200 }} options={[{ value: '', label: 'Tất cả thư mục' }, ...(folders.data ?? []).map((f) => ({ value: f, label: f }))]} />
        <span style={{ color: '#888' }}>{list.data?.meta.total ?? 0} ảnh</span>
      </Space>

      <Spin spinning={list.isFetching}>
        {list.data?.data.length ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(190px,1fr))', gap: 16 }}>
            {list.data.data.map((m) => (
              <Card key={m._id} size="small" hoverable cover={<img src={m.url} alt={m.alt || m.filename} loading="lazy" style={{ height: 150, objectFit: 'cover' }} />}
                actions={[
                  <Button key="c" type="text" size="small" icon={<CopyOutlined />} onClick={() => copy(m.url)} aria-label="Copy URL" />,
                  <Button key="e" type="text" size="small" icon={<EditOutlined />} onClick={() => { setEdit(m); form.setFieldsValue({ alt: m.alt, folder: m.folder }); }} aria-label="Sửa alt" />,
                  <Button key="d" type="text" size="small" danger icon={<DeleteOutlined />} onClick={() => remove(m)} aria-label="Xoá" />,
                ]}>
                <Card.Meta title={<span style={{ fontSize: 12 }} title={m.filename}>{m.filename}</span>} description={<span style={{ fontSize: 11 }}>{m.width && m.height ? `${m.width}×${m.height}` : ''} {m.folder ? `· ${m.folder}` : ''}</span>} />
              </Card>
            ))}
          </div>
        ) : (
          <Empty description="Chưa có ảnh" />
        )}
      </Spin>
      <Pagination style={{ marginTop: 16, textAlign: 'right' }} current={page} pageSize={24} total={list.data?.meta.total ?? 0} onChange={setPage} showSizeChanger={false} />

      <Modal open={!!edit} title="Sửa thông tin ảnh" okText="Lưu" cancelText="Huỷ" onCancel={() => setEdit(null)} onOk={() => form.submit()} destroyOnHidden forceRender>
        <Form form={form} layout="vertical" onFinish={saveEdit}>
          {edit && <img src={edit.url} alt="" style={{ maxWidth: '100%', maxHeight: 200, display: 'block', margin: '0 auto 12px' }} />}
          <Form.Item name="alt" label="Mô tả ảnh (alt – tốt cho SEO)"><Input /></Form.Item>
          <Form.Item name="folder" label="Thư mục"><Input /></Form.Item>
          <Input readOnly value={edit?.url} addonAfter={<CopyOutlined onClick={() => edit && copy(edit.url)} />} />
        </Form>
      </Modal>
    </div>
  );
}
