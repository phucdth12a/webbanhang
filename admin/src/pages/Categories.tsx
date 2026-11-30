import { useQueryClient } from '@tanstack/react-query';
import { App, Collapse, Form, Input, Select, Switch } from 'antd';
import { apiPut, errMsg } from '../api/client';
import { useCategoryOptions } from '../api/lookups';
import CrudPage from '../components/CrudPage';
import ImagePicker from '../components/ImagePicker';
import RichEditor from '../components/RichEditor';
import SeoFields from '../components/SeoFields';
import SlugField from '../components/SlugField';

/* eslint-disable @typescript-eslint/no-explicit-any */
function descendants(all: any[], id: string): Set<string> {
  const out = new Set<string>([id]);
  let grew = true;
  while (grew) {
    grew = false;
    for (const c of all) if (c.parent && out.has(String(c.parent)) && !out.has(c._id)) { out.add(c._id); grew = true; }
  }
  return out;
}

export default function Categories() {
  const { message } = App.useApp();
  const qc = useQueryClient();
  const cats = useCategoryOptions();

  const buildTree = (rows: any[]) => {
    const byId = new Map(rows.map((r) => [r._id, { ...r, children: [] as any[] }]));
    const roots: any[] = [];
    for (const r of byId.values()) {
      const parent = r.parent ? byId.get(String(r.parent)) : undefined;
      (parent ? parent.children : roots).push(r);
    }
    const clean = (n: any): any => ({ ...n, children: n.children.length ? n.children.map(clean) : undefined });
    return roots.map(clean);
  };

  const pathLabel = (r: any) => {
    const p = cats.raw.find((c) => c._id === String(r.parent));
    return p ? `${p.name} › ${r.name}` : r.name;
  };

  return (
    <CrudPage
      title="Danh mục sản phẩm"
      endpoint="/admin/categories"
      createLabel="Thêm danh mục"
      drawerWidth={760}
      pageSize={100}
      pagination={false}
      expandAll
      transform={buildTree}
      searchPlaceholder="Tìm danh mục"
      switchField="isActive"
      switchTitle="Hiển thị"
      sortLabel={pathLabel}
      initialValues={{ isActive: true, showOnHome: false, order: 0 }}
      onSaved={() => qc.invalidateQueries({ queryKey: ['/admin/categories', 'options'] })}
      toForm={(r) => ({ ...r, parent: r.parent ?? undefined })}
      toBody={(v) => ({ ...v, parent: v.parent ?? null })}
      columns={[
        { title: 'Ảnh', dataIndex: 'image', width: 70, render: (u?: string) => (u ? <img src={u} alt="" width={44} height={44} style={{ objectFit: 'cover', borderRadius: 6 }} /> : null) },
        { title: 'Tên danh mục', dataIndex: 'name', render: (n: string) => <b>{n}</b> },
        { title: 'Slug', dataIndex: 'slug', render: (s: string) => <code>{s}</code> },
        { title: 'Sản phẩm', dataIndex: 'productCount', width: 100, align: 'center' as const },
        {
          title: 'Trang chủ', dataIndex: 'showOnHome', width: 100, align: 'center' as const,
          render: (v: boolean, r: any) => (
            <Switch size="small" checked={v} onChange={async (c) => {
              try { await apiPut(`/admin/categories/${r._id}`, { showOnHome: c }); qc.invalidateQueries({ queryKey: ['/admin/categories'] }); } catch (e) { message.error(errMsg(e)); }
            }} />
          ),
        },
      ]}
      renderForm={(form, record) => {
        const blocked = record ? descendants(cats.raw, record._id) : new Set<string>();
        return (
          <>
            <Form.Item name="name" label="Tên danh mục" rules={[{ required: true, message: 'Vui lòng nhập tên' }]}><Input /></Form.Item>
            <SlugField form={form} editing={!!record} prefix="/danh-muc-san-pham/" />
            <Form.Item name="parent" label="Danh mục cha" extra="Để trống = danh mục gốc">
              <Select allowClear placeholder="Chọn danh mục cha" options={cats.options.filter((o) => !blocked.has(o.value))} showSearch optionFilterProp="label" />
            </Form.Item>
            <Form.Item name="image" label="Ảnh đại diện"><ImagePicker /></Form.Item>
            <Form.Item name="homeSummary" label="Mô tả ngắn (thẻ ở trang chủ)"><Input.TextArea rows={2} maxLength={200} showCount /></Form.Item>
            <Form.Item name="description" label="Mô tả danh mục (hiển thị đầu trang danh mục)"><RichEditor minHeight={160} /></Form.Item>
            <Form.Item name="showOnHome" label="Hiển thị ở trang chủ" valuePropName="checked"><Switch /></Form.Item>
            <Form.Item name="isActive" label="Đang hoạt động" valuePropName="checked"><Switch /></Form.Item>
            <Collapse items={[{ key: 'seo', label: 'SEO', children: <SeoFields />, forceRender: true }]} />
          </>
        );
      }}
    />
  );
}
