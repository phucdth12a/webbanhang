import { Form, Input, Select } from 'antd';
import CrudPage from '../components/CrudPage';

export default function Redirects() {
  return (
    <CrudPage
      title="Redirect (giữ link cũ)"
      endpoint="/admin/redirects"
      createLabel="Thêm redirect"
      searchPlaceholder="Tìm đường dẫn"
      drawerWidth={520}
      initialValues={{ code: 301 }}
      columns={[
        { title: 'Từ', dataIndex: 'from', render: (v: string) => <code>{v}</code> },
        { title: 'Đến', dataIndex: 'to', render: (v: string) => <code>{v}</code> },
        { title: 'Mã', dataIndex: 'code', width: 90 },
      ]}
      renderForm={() => (
        <>
          <Form.Item name="from" label="Đường dẫn cũ" rules={[{ required: true, message: 'Nhập đường dẫn cũ' }, { pattern: /^\//, message: 'Phải bắt đầu bằng /' }]} extra="VD: /san-pham-cu/"><Input /></Form.Item>
          <Form.Item name="to" label="Chuyển đến" rules={[{ required: true, message: 'Nhập đường dẫn mới' }]} extra="VD: /cua-hang/ hoặc https://..."><Input /></Form.Item>
          <Form.Item name="code" label="Loại"><Select options={[{ value: 301, label: '301 – Vĩnh viễn' }, { value: 302, label: '302 – Tạm thời' }]} /></Form.Item>
        </>
      )}
    />
  );
}
