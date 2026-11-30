import { DownloadOutlined, EyeOutlined, PhoneOutlined } from '@ant-design/icons';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { App, Button, DatePicker, Descriptions, Drawer, Input, Select, Space } from 'antd';
import dayjs, { type Dayjs } from 'dayjs';
import { useState } from 'react';
import { api, apiList, apiPut, errMsg } from '../api/client';
import DataTable from '../components/DataTable';
import StatusTag, { STATUS_OPTIONS } from '../components/StatusTag';

/* eslint-disable @typescript-eslint/no-explicit-any */
const STATUSES = ['new', 'contacted', 'quoted', 'closed', 'spam'];

export default function Leads() {
  const { message } = App.useApp();
  const qc = useQueryClient();
  const [filters, setFilters] = useState<Record<string, any>>({});
  const [detail, setDetail] = useState<any | null>(null);
  const [status, setStatus] = useState<string>('new');
  const [note, setNote] = useState('');
  const [assigned, setAssigned] = useState<string | undefined>();
  const [saving, setSaving] = useState(false);

  // danh sách người phụ trách (chỉ admin gọi được /admin/users; editor thì rỗng)
  const users = useQuery({ queryKey: ['/admin/users', 'options'], queryFn: async () => (await apiList('/admin/users', { limit: 100 })).data, retry: false, staleTime: 60_000 });

  const set = (k: string) => (v: any) => setFilters((f) => ({ ...f, [k]: v || undefined }));
  const refresh = () => qc.invalidateQueries({ queryKey: ['/admin/leads'] });

  const open = (r: any) => {
    setDetail(r);
    setStatus(r.status);
    setNote(r.note ?? '');
    setAssigned(r.assignedTo?._id);
  };

  const save = async () => {
    setSaving(true);
    try {
      const updated = await apiPut(`/admin/leads/${detail._id}`, { status, note, assignedTo: assigned ?? null });
      message.success('Đã cập nhật');
      setDetail(updated);
      refresh();
    } catch (e) {
      message.error(errMsg(e));
    } finally {
      setSaving(false);
    }
  };

  const exportCsv = async () => {
    try {
      const res = await api.get('/admin/leads/export', { params: filters, responseType: 'blob' });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = `leads-${dayjs().format('YYYYMMDD')}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      message.error(errMsg(e));
    }
  };

  const onRange = (v: null | [Dayjs | null, Dayjs | null]) =>
    setFilters((f) => ({ ...f, from: v?.[0]?.format('YYYY-MM-DD'), to: v?.[1]?.format('YYYY-MM-DD') }));

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 8 }}>
        <h2 style={{ margin: 0 }}>Khách hàng liên hệ</h2>
        <Button icon={<DownloadOutlined />} onClick={exportCsv}>Xuất Excel / CSV</Button>
      </div>
      <DataTable
        endpoint="/admin/leads"
        params={filters}
        refetchInterval={60_000}
        searchPlaceholder="Tìm theo tên / SĐT / email / công ty"
        toolbar={
          <>
            <Select allowClear placeholder="Loại" style={{ width: 120 }} onChange={set('type')} options={[{ value: 'contact', label: 'Liên hệ' }, { value: 'quote', label: 'Báo giá' }]} />
            <Select allowClear placeholder="Trạng thái" style={{ width: 140 }} onChange={set('status')} options={STATUS_OPTIONS(STATUSES)} />
            <DatePicker.RangePicker format="DD/MM/YYYY" onChange={onRange as any} />
          </>
        }
        columns={[
          { title: 'Thời gian', dataIndex: 'createdAt', width: 130, render: (v: string) => dayjs(v).format('DD/MM/YY HH:mm') },
          { title: 'Loại', dataIndex: 'type', width: 90, render: (v: string) => <StatusTag status={v} /> },
          { title: 'Họ tên', dataIndex: 'fullName', render: (v: string, r: any) => <a onClick={() => open(r)}><b>{v}</b></a> },
          { title: 'SĐT', dataIndex: 'phone', render: (v: string) => <a href={`tel:${v}`}><PhoneOutlined /> {v}</a> },
          { title: 'Email', dataIndex: 'email', ellipsis: true },
          { title: 'Công ty', dataIndex: 'company', ellipsis: true },
          { title: 'Quan tâm', dataIndex: 'interest', ellipsis: true, width: 180 },
          { title: 'Sản phẩm', dataIndex: 'productRef', ellipsis: true, width: 200, render: (p?: { name: string }) => p?.name ?? '—' },
          { title: 'Trạng thái', dataIndex: 'status', width: 120, render: (v: string) => <StatusTag status={v} /> },
          { title: 'Phụ trách', dataIndex: 'assignedTo', width: 120, render: (u?: { name: string }) => u?.name ?? '—' },
          { title: '', key: 'a', width: 60, fixed: 'right' as const, render: (_: unknown, r: any) => <Button size="small" icon={<EyeOutlined />} onClick={() => open(r)} aria-label="Xem chi tiết" /> },
        ]}
      />

      <Drawer open={!!detail} onClose={() => setDetail(null)} size={560} title={detail ? `${detail.fullName} — ${detail.type === 'quote' ? 'Yêu cầu báo giá' : 'Liên hệ'}` : ''} destroyOnHidden
        extra={<Button type="primary" loading={saving} onClick={save}>Lưu</Button>}>
        {detail && (
          <Space orientation="vertical" size={20} style={{ width: '100%' }}>
            <Descriptions column={1} size="small" bordered
              items={[
                { key: 't', label: 'Thời gian', children: dayjs(detail.createdAt).format('DD/MM/YYYY HH:mm:ss') },
                { key: 'n', label: 'Họ tên', children: detail.fullName },
                { key: 'p', label: 'SĐT', children: <a href={`tel:${detail.phone}`}>{detail.phone}</a> },
                { key: 'e', label: 'Email', children: detail.email ? <a href={`mailto:${detail.email}`}>{detail.email}</a> : '—' },
                { key: 'c', label: 'Công ty', children: detail.company || '—' },
                { key: 'i', label: 'Quan tâm', children: detail.interest || '—' },
                { key: 'pr', label: 'Sản phẩm', children: detail.productRef?.name ?? '—' },
                { key: 'm', label: 'Nội dung', children: <span style={{ whiteSpace: 'pre-wrap' }}>{detail.message || '—'}</span> },
                { key: 's', label: 'Trang gửi', children: detail.sourceUrl ? <a href={detail.sourceUrl} target="_blank" rel="noreferrer" style={{ wordBreak: 'break-all' }}>{detail.sourceUrl}</a> : '—' },
                { key: 'ip', label: 'IP', children: detail.ip || '—' },
              ]}
            />
            <div>
              <div style={{ marginBottom: 6, fontWeight: 600 }}>Trạng thái</div>
              <Select value={status} onChange={setStatus} style={{ width: 200 }} options={STATUS_OPTIONS(STATUSES)} />
            </div>
            <div>
              <div style={{ marginBottom: 6, fontWeight: 600 }}>Người phụ trách</div>
              <Select allowClear value={assigned} onChange={setAssigned} style={{ width: 260 }} placeholder="Chưa phân công" options={(users.data ?? []).map((u: any) => ({ value: u._id, label: `${u.name} (${u.email})` }))} />
            </div>
            <div>
              <div style={{ marginBottom: 6, fontWeight: 600 }}>Ghi chú nội bộ</div>
              <Input.TextArea rows={4} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Ghi chú cuộc gọi, báo giá..." />
            </div>
          </Space>
        )}
      </Drawer>
    </div>
  );
}
