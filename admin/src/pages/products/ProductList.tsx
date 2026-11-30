import { CopyOutlined, EditOutlined, EyeOutlined, PlusOutlined, StarFilled, StarOutlined } from '@ant-design/icons';
import { useQueryClient } from '@tanstack/react-query';
import { App, Button, Select, Space, Switch, Tooltip } from 'antd';
import dayjs from 'dayjs';
import { useState, type Key } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiDelete, apiPatch, apiPost, apiPut, errMsg } from '../../api/client';
import { useBrandOptions, useCategoryOptions } from '../../api/lookups';
import ConfirmDelete from '../../components/ConfirmDelete';
import DataTable from '../../components/DataTable';
import StatusTag, { STATUS_OPTIONS } from '../../components/StatusTag';
import { WEB_URL } from '../../lib/slug';

/* eslint-disable @typescript-eslint/no-explicit-any */
export default function ProductList() {
  const { message, modal } = App.useApp();
  const qc = useQueryClient();
  const nav = useNavigate();
  const cats = useCategoryOptions();
  const brands = useBrandOptions();
  const [filters, setFilters] = useState<Record<string, any>>({});
  const [selected, setSelected] = useState<Key[]>([]);
  const refresh = () => qc.invalidateQueries({ queryKey: ['/admin/products'] });
  const set = (k: string) => (v: any) => setFilters((f) => ({ ...f, [k]: v ?? undefined }));

  const run = async (fn: () => Promise<unknown>, ok: string) => {
    try {
      await fn();
      message.success(ok);
      refresh();
    } catch (e) {
      message.error(errMsg(e));
    }
  };

  const columns = [
    { title: 'Ảnh', dataIndex: 'images', width: 70, render: (im?: { url: string }[]) => (im?.[0] ? <img src={im[0].url} alt="" width={48} height={48} style={{ objectFit: 'cover', borderRadius: 6 }} /> : <div style={{ width: 48, height: 48, background: '#f0f0f0', borderRadius: 6 }} />) },
    { title: 'Tên sản phẩm', dataIndex: 'name', width: 320, render: (n: string, r: any) => <Link to={`/products/${r._id}/edit`}><b>{n}</b></Link> },
    { title: 'Danh mục', dataIndex: 'primaryCategory', render: (c?: { name: string }) => c?.name ?? '—' },
    { title: 'Thương hiệu', dataIndex: 'brand', render: (b?: { name: string }) => b?.name ?? '—' },
    { title: 'Nổi bật', dataIndex: 'isFeatured', align: 'center' as const, width: 90, render: (v: boolean, r: any) => <Switch size="small" checked={v} checkedChildren={<StarFilled />} unCheckedChildren={<StarOutlined />} onChange={(c) => run(() => apiPut(`/admin/products/${r._id}`, { isFeatured: c }), 'Đã cập nhật')} /> },
    {
      title: 'Trạng thái', dataIndex: 'status', width: 120,
      render: (s: string, r: any) => (
        <Select size="small" variant="borderless" value={s} style={{ width: 110 }} options={STATUS_OPTIONS(['published', 'draft'])} labelRender={() => <StatusTag status={s} />} onChange={(v) => run(() => apiPatch(`/admin/products/${r._id}/status`, { status: v }), 'Đã đổi trạng thái')} />
      ),
    },
    { title: 'Cập nhật', dataIndex: 'updatedAt', width: 130, render: (v: string) => dayjs(v).format('DD/MM/YYYY HH:mm') },
    {
      title: 'Thao tác', key: 'actions', fixed: 'right' as const, width: 190,
      render: (_: unknown, r: any) => (
        <Space size={4}>
          <Tooltip title="Sửa"><Button size="small" icon={<EditOutlined />} onClick={() => nav(`/products/${r._id}/edit`)} /></Tooltip>
          <Tooltip title="Nhân bản"><Button size="small" icon={<CopyOutlined />} onClick={() => run(async () => { const c = await apiPost(`/admin/products/${r._id}/duplicate`); nav(`/products/${c._id}/edit`); }, 'Đã nhân bản (bản nháp)')} /></Tooltip>
          <Tooltip title="Xem trên web"><Button size="small" icon={<EyeOutlined />} href={`${WEB_URL}/san-pham/${r.slug}/`} target="_blank" /></Tooltip>
          <ConfirmDelete onConfirm={async () => { await apiDelete(`/admin/products/${r._id}`); refresh(); }} />
        </Space>
      ),
    },
  ];

  const bulk = (label: string, fn: () => Promise<unknown>, danger = false) => (
    <Button danger={danger} onClick={() => modal.confirm({ title: `${label} ${selected.length} sản phẩm đã chọn?`, okText: label, cancelText: 'Huỷ', okButtonProps: { danger }, onOk: () => run(fn, 'Hoàn tất') })}>
      {label}
    </Button>
  );

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16, flexWrap: 'wrap', gap: 8 }}>
        <h2 style={{ margin: 0 }}>Sản phẩm</h2>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => nav('/products/new')}>Thêm sản phẩm</Button>
      </div>
      <DataTable
        endpoint="/admin/products"
        columns={columns}
        params={filters}
        selectable
        onSelectionChange={setSelected}
        searchPlaceholder="Tìm theo tên / SKU"
        toolbar={
          <>
            <Select allowClear placeholder="Danh mục" style={{ width: 200 }} options={cats.options} loading={cats.loading} onChange={(v) => set('category')(cats.raw.find((c) => c._id === v)?.slug)} showSearch optionFilterProp="label" />
            <Select allowClear placeholder="Thương hiệu" style={{ width: 160 }} options={brands.options} onChange={set('brand')} />
            <Select allowClear placeholder="Trạng thái" style={{ width: 130 }} options={STATUS_OPTIONS(['published', 'draft'])} onChange={set('status')} />
            <Select allowClear placeholder="Nổi bật" style={{ width: 120 }} options={[{ value: 'true', label: 'Nổi bật' }, { value: 'false', label: 'Không' }]} onChange={set('isFeatured')} />
            {selected.length > 0 && (
              <>
                {bulk('Đặt nổi bật', () => apiPost('/admin/products/bulk-featured', { ids: selected, value: true }))}
                {bulk('Bỏ nổi bật', () => apiPost('/admin/products/bulk-featured', { ids: selected, value: false }))}
                {bulk('Xoá', () => apiPost('/admin/products/bulk-delete', { ids: selected }), true)}
              </>
            )}
          </>
        }
      />
    </div>
  );
}
