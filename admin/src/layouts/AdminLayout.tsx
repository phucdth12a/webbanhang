import { Layout, Menu, Typography } from 'antd';
import { Outlet } from 'react-router-dom';

const { Sider, Header, Content } = Layout;

export default function AdminLayout() {
  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider theme="dark" width={240}>
        <div style={{ color: '#fff', padding: 16, fontWeight: 700 }}>Khử Tĩnh Điện</div>
        <Menu theme="dark" mode="inline" items={[]} />
      </Sider>
      <Layout>
        <Header style={{ background: '#fff', padding: '0 24px' }}>
          <Typography.Text strong>Quản trị</Typography.Text>
        </Header>
        <Content style={{ margin: 24 }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}
