import { DeleteOutlined, PlusOutlined, SaveOutlined } from '@ant-design/icons';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { App, Button, Card, Form, Input, InputNumber, Select, Skeleton, Space, Switch, Tabs } from 'antd';
import { useEffect, useRef, useState } from 'react';
import { useBlocker, useNavigate, useParams } from 'react-router-dom';
import { apiGet, apiPost, apiPut, errMsg } from '../../api/client';
import { useBrandOptions, useCategoryOptions, useProductOptions } from '../../api/lookups';
import { ImageListPicker } from '../../components/ImagePicker';
import RichEditor from '../../components/RichEditor';
import SeoFields from '../../components/SeoFields';
import SlugInput from '../../components/SlugInput';
import SortableRows from '../../components/SortableRows';
import { STATUS_OPTIONS } from '../../components/StatusTag';
import { WEB_URL } from '../../lib/slug';

/* eslint-disable @typescript-eslint/no-explicit-any */
const idOf = (v: any) => (v && typeof v === 'object' ? v._id : v);

async function loadProduct(id: string) {
  const p = await apiGet(`/admin/products/${id}`);
  // related chỉ có id -> lấy tên để hiển thị trong Select
  const related = await Promise.all(
    (p.related ?? []).map(async (rid: string) => {
      try {
        const r = await apiGet(`/admin/products/${rid}`);
        return { value: r._id, label: r.name };
      } catch {
        return null;
      }
    }),
  );
  return { ...p, primaryCategory: idOf(p.primaryCategory), brand: idOf(p.brand), categories: (p.categories ?? []).map(idOf), related: related.filter(Boolean) };
}

export default function ProductForm() {
  const { id } = useParams();
  const isEdit = !!id;
  const nav = useNavigate();
  const qc = useQueryClient();
  const { message, modal } = App.useApp();
  const [form] = Form.useForm();
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const bypass = useRef(false);
  const [relSearch, setRelSearch] = useState('');

  const cats = useCategoryOptions();
  const brands = useBrandOptions();
  const prods = useProductOptions(relSearch);

  const existing = useQuery({ queryKey: ['product-edit', id], queryFn: () => loadProduct(id!), enabled: isEdit, gcTime: 0 });

  useEffect(() => {
    if (existing.data) {
      form.setFieldsValue({ ...existing.data, related: existing.data.related.map((r: any) => r.value) });
      setDirty(false);
    }
  }, [existing.data, form]);

  // chặn rời trang khi chưa lưu
  const blocker = useBlocker(({ currentLocation, nextLocation }) => dirty && !bypass.current && currentLocation.pathname !== nextLocation.pathname);
  useEffect(() => {
    if (blocker.state === 'blocked') {
      modal.confirm({
        title: 'Bạn có thay đổi chưa lưu',
        content: 'Rời khỏi trang sẽ mất các thay đổi.',
        okText: 'Rời trang',
        cancelText: 'Ở lại',
        okButtonProps: { danger: true },
        onOk: () => blocker.proceed(),
        onCancel: () => blocker.reset(),
      });
    }
  }, [blocker, modal]);
  useEffect(() => {
    const h = (e: BeforeUnloadEvent) => dirty && e.preventDefault();
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [dirty]);

  const watchedCats: string[] = Form.useWatch('categories', form) ?? [];
  const name = Form.useWatch('name', form);

  const relatedOptions = [
    ...((existing.data?.related as any[]) ?? []),
    ...prods.options.filter((o) => o.value !== id),
  ].filter((o, i, a) => a.findIndex((x) => x.value === o.value) === i);

  const onFinish = async (v: any) => {
    setSaving(true);
    const body = {
      ...v,
      price: v.price === undefined || v.price === null || v.price === '' ? null : v.price,
      priceText: v.priceText || 'Liên hệ',
      primaryCategory: v.primaryCategory || null,
      brand: v.brand || null,
      images: (v.images ?? []).filter((i: any) => i?.url),
      specs: (v.specs ?? []).filter((s: any) => s?.label || s?.value),
      applications: v.applications ?? [],
      related: v.related ?? [],
    };
    try {
      const saved = isEdit ? await apiPut(`/admin/products/${id}`, body) : await apiPost('/admin/products', body);
      message.success('Đã lưu sản phẩm');
      bypass.current = true;
      setDirty(false);
      qc.invalidateQueries({ queryKey: ['/admin/products'] });
      qc.invalidateQueries({ queryKey: ['product-edit', id] });
      if (!isEdit) nav(`/products/${saved._id}/edit`, { replace: true });
      else bypass.current = false;
    } catch (e) {
      message.error(errMsg(e));
    } finally {
      setSaving(false);
    }
  };

  if (isEdit && existing.isLoading) return <Skeleton active paragraph={{ rows: 12 }} />;
  if (isEdit && existing.isError) return <Card>Không tải được sản phẩm: {errMsg(existing.error)}</Card>;

  const tab = (key: string, label: string, children: React.ReactNode) => ({ key, label, children, forceRender: true });

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={onFinish}
      onValuesChange={() => setDirty(true)}
      onFinishFailed={() => message.error('Vui lòng kiểm tra lại các trường bắt buộc')}
      initialValues={{ status: 'published', isFeatured: false, order: 0, categories: [], images: [], specs: [], applications: [], related: [], priceText: 'Liên hệ' }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 8 }}>
        <h2 style={{ margin: 0 }}>{isEdit ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h2>
        <Space>
          {isEdit && existing.data?.slug && <Button href={`${WEB_URL}/san-pham/${existing.data.slug}/`} target="_blank">Xem trên web</Button>}
          <Button onClick={() => nav('/products')}>Danh sách</Button>
          <Button type="primary" htmlType="submit" icon={<SaveOutlined />} loading={saving}>Lưu</Button>
        </Space>
      </div>

      <Card>
        <Tabs
          items={[
            tab('general', 'Thông tin chung', (
              <>
                <Form.Item name="name" label="Tên sản phẩm" rules={[{ required: true, message: 'Vui lòng nhập tên sản phẩm' }]}><Input size="large" /></Form.Item>
                <Space style={{ width: '100%' }} size={16} align="start" wrap>
                  <Form.Item name="slug" label="Slug (URL)" style={{ width: 360 }} extra="Tự sinh từ tên, có thể chỉnh tay"><SlugInput from={isEdit ? undefined : name} prefix="/san-pham/" /></Form.Item>
                  <Form.Item name="sku" label="SKU / Mã" style={{ width: 200 }}><Input /></Form.Item>
                </Space>
                <Form.Item name="categories" label="Danh mục"><Select mode="multiple" options={cats.options} loading={cats.loading} optionFilterProp="label" placeholder="Chọn một hoặc nhiều danh mục" /></Form.Item>
                <Form.Item name="primaryCategory" label="Danh mục chính (dùng cho breadcrumb)" extra="Mặc định là danh mục đầu tiên">
                  <Select allowClear options={cats.options.filter((o) => watchedCats.includes(o.value))} placeholder="Chọn từ các danh mục đã chọn" />
                </Form.Item>
                <Form.Item name="brand" label="Thương hiệu"><Select allowClear options={brands.options} placeholder="Chọn thương hiệu" /></Form.Item>
                <Space size={16} wrap align="start">
                  <Form.Item name="price" label="Giá (VNĐ)" extra="Để trống = “Liên hệ”"><InputNumber min={0} style={{ width: 180 }} formatter={(v) => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, '.')} parser={(v) => Number(String(v).replace(/\./g, '')) as any} /></Form.Item>
                  <Form.Item name="priceText" label="Hiển thị giá khi chưa có giá"><Input style={{ width: 180 }} /></Form.Item>
                  <Form.Item name="order" label="Thứ tự"><InputNumber style={{ width: 100 }} /></Form.Item>
                </Space>
                <Space size={32} wrap>
                  <Form.Item name="status" label="Trạng thái"><Select style={{ width: 160 }} options={STATUS_OPTIONS(['published', 'draft'])} /></Form.Item>
                  <Form.Item name="isFeatured" label="Sản phẩm nổi bật" valuePropName="checked"><Switch /></Form.Item>
                </Space>
                <Form.Item name="tags" label="Tags"><Select mode="tags" tokenSeparators={[',']} placeholder="Gõ rồi Enter" /></Form.Item>
              </>
            )),
            tab('images', 'Hình ảnh', (
              <Form.Item name="images" extra="Ảnh đầu tiên là ảnh đại diện; kéo thả để sắp xếp. Ảnh thứ 2 hiện khi rê chuột ở danh sách."><ImageListPicker /></Form.Item>
            )),
            tab('desc', 'Mô tả', (
              <>
                <Form.Item name="shortDescription" label="Mô tả ngắn"><RichEditor minHeight={120} /></Form.Item>
                <Form.Item name="description" label="Mô tả chi tiết"><RichEditor minHeight={360} /></Form.Item>
              </>
            )),
            tab('specs', 'Thông số kỹ thuật', (
              <Form.List name="specs">
                {(fields, { add, remove, move }) => (
                  <>
                    <SortableRows
                      ids={fields.map((f) => f.key)}
                      move={move}
                      renderRow={(i) => {
                        const f = fields[i];
                        return (
                          <Space align="start" style={{ width: '100%', marginBottom: 8 }}>
                            <Form.Item name={[f.name, 'label']} noStyle><Input placeholder="Tên thông số" style={{ width: 240 }} /></Form.Item>
                            <Form.Item name={[f.name, 'value']} noStyle><Input placeholder="Giá trị" style={{ width: 420, maxWidth: '60vw' }} /></Form.Item>
                            <Button type="text" danger icon={<DeleteOutlined />} onClick={() => remove(f.name)} aria-label="Xoá dòng" />
                          </Space>
                        );
                      }}
                    />
                    <Button icon={<PlusOutlined />} onClick={() => add({ label: '', value: '' })}>Thêm thông số</Button>
                  </>
                )}
              </Form.List>
            )),
            tab('apps', 'Ứng dụng', (
              <Form.Item name="applications" label="Danh sách ứng dụng" extra="Gõ nội dung rồi Enter để thêm"><Select mode="tags" tokenSeparators={[',']} open={false} placeholder="VD: Ngành in & bao bì" /></Form.Item>
            )),
            tab('related', 'Sản phẩm liên quan', (
              <Form.Item name="related" label="Sản phẩm liên quan" extra="Để trống: website tự lấy 8 sản phẩm cùng danh mục chính">
                <Select mode="multiple" showSearch filterOption={false} onSearch={setRelSearch} options={relatedOptions} loading={prods.loading} placeholder="Tìm sản phẩm theo tên" />
              </Form.Item>
            )),
            tab('seo', 'SEO', <SeoFields />),
          ]}
        />
      </Card>
    </Form>
  );
}
