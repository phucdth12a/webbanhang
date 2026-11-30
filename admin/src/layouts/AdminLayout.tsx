import {
  AppstoreOutlined, BellOutlined, CommentOutlined, DashboardOutlined, FileTextOutlined, FolderOpenOutlined, HomeOutlined, LinkOutlined, LockOutlined,
  LogoutOutlined, MenuOutlined, PictureOutlined, QuestionCircleOutlined, SettingOutlined, ShoppingOutlined, StarOutlined, SwapOutlined, TagsOutlined, TeamOutlined, UserOutlined,
} from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { App, Avatar, Badge, Breadcrumb, Button, Dropdown, Form, Input, Layout, Menu, Modal, Space, Typography } from 'antd';
import { useMemo, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { apiList, apiPut, errMsg } from '../api/client';
import { useAuth } from '../auth/AuthContext';

const { Sider, Header, Content } = Layout;

const LABELS: Record<string, string> = {
  products: 'Sản phẩm', new: 'Thêm mới', categories: 'Danh mục', brands: 'Thương hiệu', home: 'Trang chủ', banners: 'Banner / Slider', sections: 'Sections',
  pages: 'Trang tĩnh', applications: 'Ứng dụng & Giải pháp', faqs: 'FAQ', leads: 'Khách hàng liên hệ', reviews: 'Đánh giá', media: 'Thư viện ảnh',
  menus: 'Menu', settings: 'Cài đặt', redirects: 'Redirect', users: 'Người dùng', edit: 'Chỉnh sửa',
};

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const { message } = App.useApp();
  const nav = useNavigate();
  const loc = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [pwOpen, setPwOpen] = useState(false);
  const [pwForm] = Form.useForm();

  // badge lead mới, polling 60s
  const newLeads = useQuery({
    queryKey: ['/admin/leads', 'badge'],
    queryFn: () => apiList('/admin/leads', { status: 'new', limit: 1 }),
    refetchInterval: 60_000,
  });
  const badge = newLeads.data?.meta.total ?? 0;

  const items = useMemo(() => {
    const base = [
      { key: '/', icon: <DashboardOutlined />, label: <Link to="/">Dashboard</Link> },
      {
        key: 'g-products', icon: <ShoppingOutlined />, label: 'Sản phẩm',
        children: [
          { key: '/products', label: <Link to="/products">Danh sách</Link> },
          { key: '/products/new', label: <Link to="/products/new">Thêm mới</Link> },
        ],
      },
      { key: '/categories', icon: <AppstoreOutlined />, label: <Link to="/categories">Danh mục</Link> },
      { key: '/brands', icon: <TagsOutlined />, label: <Link to="/brands">Thương hiệu</Link> },
      {
        key: 'g-home', icon: <HomeOutlined />, label: 'Trang chủ',
        children: [
          { key: '/home/banners', label: <Link to="/home/banners">Banner / Slider</Link> },
          { key: '/home/sections', label: <Link to="/home/sections">Sections</Link> },
        ],
      },
      { key: '/pages', icon: <FileTextOutlined />, label: <Link to="/pages">Trang tĩnh</Link> },
      { key: '/applications', icon: <FolderOpenOutlined />, label: <Link to="/applications">Ứng dụng & Giải pháp</Link> },
      { key: '/faqs', icon: <QuestionCircleOutlined />, label: <Link to="/faqs">FAQ</Link> },
      { key: '/leads', icon: <BellOutlined />, label: <Link to="/leads">Khách hàng liên hệ <Badge count={badge} size="small" offset={[6, -2]} /></Link> },
      { key: '/reviews', icon: <StarOutlined />, label: <Link to="/reviews">Đánh giá</Link> },
      { key: '/media', icon: <PictureOutlined />, label: <Link to="/media">Thư viện ảnh</Link> },
      { key: '/menus', icon: <MenuOutlined />, label: <Link to="/menus">Menu</Link> },
      { key: '/settings', icon: <SettingOutlined />, label: <Link to="/settings">Cài đặt</Link> },
      { key: '/redirects', icon: <SwapOutlined />, label: <Link to="/redirects">Redirect</Link> },
    ];
    if (user?.role === 'admin') base.push({ key: '/users', icon: <TeamOutlined />, label: <Link to="/users">Người dùng</Link> });
    return base;
  }, [badge, user?.role]);

  const path = loc.pathname;
  const selected = useMemo(() => {
    const flat = items.flatMap((i) => ('children' in i && i.children ? i.children : [i])).map((i) => i.key as string);
    return flat.filter((k) => (k === '/' ? path === '/' : path === k || path.startsWith(k + '/'))).sort((a, b) => b.length - a.length).slice(0, 1);
  }, [items, path]);
  const openKeys = path.startsWith('/products') ? ['g-products'] : path.startsWith('/home') ? ['g-home'] : [];

  const crumbs = [{ title: <Link to="/">Trang chủ</Link> }, ...path.split('/').filter(Boolean).map((seg) => ({ title: LABELS[seg] ?? (seg.length > 18 ? '…' : seg) }))];

  const changePw = async (v: { currentPassword: string; newPassword: string }) => {
    try {
      await apiPut('/auth/change-password', { currentPassword: v.currentPassword, newPassword: v.newPassword });
      message.success('Đã đổi mật khẩu');
      setPwOpen(false);
      pwForm.resetFields();
    } catch (e) {
      message.error(errMsg(e));
    }
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider theme="dark" width={250} collapsible collapsed={collapsed} onCollapse={setCollapsed} breakpoint="lg" style={{ position: 'sticky', top: 0, height: '100vh', overflow: 'auto' }}>
        <div style={{ color: '#fff', padding: '18px 16px', fontWeight: 800, fontSize: collapsed ? 14 : 16, whiteSpace: 'nowrap', textAlign: collapsed ? 'center' : 'left' }}>
          {collapsed ? 'KTĐ' : 'Khử Tĩnh Điện'}
        </div>
        <Menu theme="dark" mode="inline" items={items} selectedKeys={selected} defaultOpenKeys={openKeys} key={openKeys.join()} />
      </Sider>
      <Layout>
        <Header style={{ background: '#fff', padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #eef1f7' }}>
          <Breadcrumb items={crumbs} />
          <Space size="middle">
            <a href={import.meta.env.VITE_WEB_URL || 'http://localhost:3000'} target="_blank" rel="noreferrer"><LinkOutlined /> Xem website</a>
            <Dropdown
              trigger={['click']}
              menu={{
                items: [
                  { key: 'pw', icon: <LockOutlined />, label: 'Đổi mật khẩu', onClick: () => setPwOpen(true) },
                  { type: 'divider' },
                  { key: 'out', icon: <LogoutOutlined />, label: 'Đăng xuất', danger: true, onClick: async () => { await logout(); nav('/login'); } },
                ],
              }}
            >
              <Space style={{ cursor: 'pointer' }}>
                <Avatar style={{ background: '#155BB8' }} icon={<UserOutlined />} />
                <span>
                  <Typography.Text strong>{user?.name}</Typography.Text>
                  <Typography.Text type="secondary" style={{ marginLeft: 6, fontSize: 12 }}>{user?.role === 'admin' ? 'Admin' : 'Biên tập'}</Typography.Text>
                </span>
              </Space>
            </Dropdown>
          </Space>
        </Header>
        <Content style={{ margin: 24 }}>
          <Outlet />
        </Content>
      </Layout>

      <Modal open={pwOpen} title="Đổi mật khẩu" okText="Đổi mật khẩu" cancelText="Huỷ" onCancel={() => setPwOpen(false)} onOk={() => pwForm.submit()} destroyOnHidden>
        <Form form={pwForm} layout="vertical" onFinish={changePw}>
          <Form.Item name="currentPassword" label="Mật khẩu hiện tại" rules={[{ required: true }]}><Input.Password autoComplete="current-password" /></Form.Item>
          <Form.Item name="newPassword" label="Mật khẩu mới" rules={[{ required: true, min: 8, message: 'Tối thiểu 8 ký tự' }]}><Input.Password autoComplete="new-password" /></Form.Item>
          <Form.Item name="confirm" label="Nhập lại mật khẩu mới" dependencies={['newPassword']} rules={[{ required: true }, ({ getFieldValue }) => ({ validator: (_, v) => (!v || getFieldValue('newPassword') === v ? Promise.resolve() : Promise.reject(new Error('Mật khẩu không khớp'))) })]}>
            <Input.Password autoComplete="new-password" />
          </Form.Item>
        </Form>
      </Modal>
      <span hidden><CommentOutlined /><Button /></span>
    </Layout>
  );
}
