import { Alert, Form, Input, Select, Switch } from 'antd';
import dayjs from 'dayjs';
import CrudPage from '../components/CrudPage';
import StatusTag from '../components/StatusTag';
import { useAuth } from '../auth/AuthContext';

/* eslint-disable @typescript-eslint/no-explicit-any */
export default function Users() {
  const { user } = useAuth();
  return (
    <CrudPage
      title="Người dùng"
      endpoint="/admin/users"
      createLabel="Thêm người dùng"
      searchPlaceholder="Tìm theo tên / email"
      drawerWidth={520}
      switchField="isActive"
      switchTitle="Hoạt động"
      initialValues={{ role: 'editor', isActive: true }}
      canDelete={(r) => r._id !== user?.id}
      toBody={(v) => { const b = { ...v }; if (!b.password) delete b.password; return b; }}
      columns={[
        { title: 'Tên', dataIndex: 'name', render: (n: string, r: any) => <b>{n}{r._id === user?.id ? ' (bạn)' : ''}</b> },
        { title: 'Email', dataIndex: 'email' },
        { title: 'Quyền', dataIndex: 'role', width: 110, render: (r: string) => (r === 'admin' ? <StatusTag status="closed" /> : <StatusTag status="new" />) },
        { title: 'Đăng nhập gần nhất', dataIndex: 'lastLoginAt', width: 170, render: (v?: string) => (v ? dayjs(v).format('DD/MM/YYYY HH:mm') : '—') },
      ]}
      renderForm={(_f, record) => (
        <>
          <Form.Item name="name" label="Họ tên" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email', message: 'Email không hợp lệ' }]}><Input autoComplete="off" /></Form.Item>
          <Form.Item name="password" label={record ? 'Đặt lại mật khẩu' : 'Mật khẩu'} rules={[{ required: !record, min: 8, message: 'Tối thiểu 8 ký tự' }]} extra={record ? 'Để trống = giữ nguyên mật khẩu hiện tại' : undefined}>
            <Input.Password autoComplete="new-password" />
          </Form.Item>
          <Form.Item name="role" label="Quyền"><Select options={[{ value: 'admin', label: 'Admin – toàn quyền, quản lý người dùng' }, { value: 'editor', label: 'Biên tập – quản lý nội dung' }]} /></Form.Item>
          <Form.Item name="isActive" label="Cho phép đăng nhập" valuePropName="checked"><Switch /></Form.Item>
          {record?._id === user?.id && <Alert type="warning" showIcon title="Bạn không thể tự khoá hoặc hạ quyền chính mình." />}
        </>
      )}
    />
  );
}
