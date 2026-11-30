import { Form, Input, Select } from 'antd';
import { useProductIdOptions } from '../api/lookups';
import CrudPage from '../components/CrudPage';
import ImagePicker from '../components/ImagePicker';
import RichEditor from '../components/RichEditor';
import SlugField from '../components/SlugField';

/* eslint-disable @typescript-eslint/no-explicit-any */
export default function Applications() {
  const prods = useProductIdOptions();
  return (
    <CrudPage
      title="Ứng dụng & Giải pháp"
      endpoint="/admin/applications"
      createLabel="Thêm ứng dụng"
      drawerWidth={820}
      switchField="isActive"
      switchTitle="Hiển thị"
      sortLabel={(r) => r.title}
      searchPlaceholder="Tìm ứng dụng"
      initialValues={{ isActive: true, relatedProducts: [] }}
      toForm={(r) => ({ ...r, relatedProducts: (r.relatedProducts ?? []).map((x: any) => (typeof x === 'object' ? x._id : x)) })}
      columns={[
        { title: 'Ảnh', dataIndex: 'image', width: 90, render: (u?: string) => (u ? <img src={u} alt="" width={72} height={48} style={{ objectFit: 'cover', borderRadius: 6 }} /> : null) },
        { title: 'Tiêu đề', dataIndex: 'title', render: (t: string, r: any) => (<div><b>{t}</b><div style={{ color: '#888', fontSize: 12 }}>{r.badge}</div></div>) },
        { title: 'Anchor', dataIndex: 'slug', render: (s: string) => <code>#{s}</code> },
        { title: 'SP liên quan', dataIndex: 'relatedProducts', width: 110, align: 'center' as const, render: (a?: any[]) => a?.length ?? 0 },
      ]}
      renderForm={(form, record) => (
        <>
          <Form.Item name="title" label="Tiêu đề" rules={[{ required: true, message: 'Vui lòng nhập tiêu đề' }]}><Input /></Form.Item>
          <SlugField form={form} source="title" editing={!!record} prefix="#" label="Anchor / slug" extra="Dùng làm liên kết neo, vd /ung-dung-giai-phap/#ep-nhua" />
          <Form.Item name="badge" label="Nhãn nhỏ"><Input placeholder="VD: Giải Pháp 01 · Ngành Bao Bì" /></Form.Item>
          <Form.Item name="image" label="Ảnh"><ImagePicker /></Form.Item>
          <Form.Item name="summary" label="Tóm tắt"><Input.TextArea rows={3} /></Form.Item>
          <Form.Item name="content" label="Cấu hình thiết bị / nội dung chi tiết"><RichEditor minHeight={200} /></Form.Item>
          <Form.Item name="relatedProducts" label="Sản phẩm liên quan">
            <Select mode="multiple" options={prods.options} loading={prods.loading} optionFilterProp="label" placeholder="Chọn sản phẩm" />
          </Form.Item>
        </>
      )}
    />
  );
}
