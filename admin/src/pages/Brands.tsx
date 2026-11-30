import { Form, Input, Switch } from 'antd';
import CrudPage from '../components/CrudPage';
import ImagePicker from '../components/ImagePicker';
import SlugField from '../components/SlugField';

export default function Brands() {
  return (
    <CrudPage
      title="Thương hiệu"
      endpoint="/admin/brands"
      createLabel="Thêm thương hiệu"
      searchPlaceholder="Tìm thương hiệu"
      switchField="showOnHome"
      switchTitle="Trang chủ"
      initialValues={{ showOnHome: false }}
      columns={[
        { title: 'Logo', dataIndex: 'logo', width: 90, render: (u?: string) => (u ? <img src={u} alt="" height={36} style={{ maxWidth: 70, objectFit: 'contain' }} /> : null) },
        { title: 'Tên', dataIndex: 'name', render: (n: string) => <b>{n}</b> },
        { title: 'Slug', dataIndex: 'slug', render: (s: string) => <code>{s}</code> },
        { title: 'Xuất xứ', dataIndex: 'country' },
      ]}
      renderForm={(form, record) => {
        return (
          <>
            <Form.Item name="name" label="Tên thương hiệu" rules={[{ required: true, message: 'Vui lòng nhập tên' }]}><Input /></Form.Item>
            <SlugField form={form} editing={!!record} />
            <Form.Item name="country" label="Xuất xứ"><Input placeholder="VD: Anh (UK)" /></Form.Item>
            <Form.Item name="logo" label="Logo"><ImagePicker /></Form.Item>
            <Form.Item name="description" label="Mô tả"><Input.TextArea rows={4} /></Form.Item>
            <Form.Item name="showOnHome" label="Hiển thị khối thương hiệu ở trang chủ" valuePropName="checked"><Switch /></Form.Item>
          </>
        );
      }}
    />
  );
}
