import { CheckOutlined, CloseOutlined } from '@ant-design/icons';
import { useQueryClient } from '@tanstack/react-query';
import { App, Button, Rate, Select, Space } from 'antd';
import dayjs from 'dayjs';
import { useState } from 'react';
import { apiDelete, apiPatch, errMsg } from '../api/client';
import ConfirmDelete from '../components/ConfirmDelete';
import DataTable from '../components/DataTable';
import StatusTag, { STATUS_OPTIONS } from '../components/StatusTag';

/* eslint-disable @typescript-eslint/no-explicit-any */
export default function Reviews() {
  const { message } = App.useApp();
  const qc = useQueryClient();
  const [status, setStatus] = useState<string | undefined>('pending');
  const refresh = () => qc.invalidateQueries({ queryKey: ['/admin/reviews'] });
  const setSt = async (id: string, st: string) => {
    try { await apiPatch(`/admin/reviews/${id}/status`, { status: st }); message.success('Đã cập nhật'); refresh(); } catch (e) { message.error(errMsg(e)); }
  };
  return (
    <div>
      <h2 style={{ marginTop: 0 }}>Đánh giá sản phẩm</h2>
      <DataTable
        endpoint="/admin/reviews"
        params={{ status }}
        searchPlaceholder="Tìm theo tên / nội dung"
        toolbar={<Select allowClear placeholder="Trạng thái" style={{ width: 150 }} value={status} onChange={setStatus} options={STATUS_OPTIONS(['pending', 'approved', 'rejected'])} />}
        columns={[
          { title: 'Thời gian', dataIndex: 'createdAt', width: 130, render: (v: string) => dayjs(v).format('DD/MM/YY HH:mm') },
          { title: 'Sản phẩm', dataIndex: 'product', width: 240, ellipsis: true, render: (p?: { name: string }) => p?.name ?? '(đã xoá)' },
          { title: 'Sao', dataIndex: 'rating', width: 150, render: (v: number) => <Rate disabled value={v} style={{ fontSize: 14 }} /> },
          { title: 'Nội dung', dataIndex: 'content', width: 320 },
          { title: 'Người gửi', dataIndex: 'name', render: (n: string, r: any) => (<div><b>{n}</b><div style={{ color: '#888', fontSize: 12 }}>{r.email}</div></div>) },
          { title: 'Trạng thái', dataIndex: 'status', width: 110, render: (s: string) => <StatusTag status={s} /> },
          {
            title: 'Thao tác', key: 'a', width: 200, fixed: 'right' as const,
            render: (_: unknown, r: any) => (
              <Space size={4}>
                <Button size="small" type="primary" icon={<CheckOutlined />} disabled={r.status === 'approved'} onClick={() => setSt(r._id, 'approved')}>Duyệt</Button>
                <Button size="small" icon={<CloseOutlined />} disabled={r.status === 'rejected'} onClick={() => setSt(r._id, 'rejected')}>Từ chối</Button>
                <ConfirmDelete onConfirm={async () => { await apiDelete(`/admin/reviews/${r._id}`); refresh(); }} />
              </Space>
            ),
          },
        ]}
      />
    </div>
  );
}
