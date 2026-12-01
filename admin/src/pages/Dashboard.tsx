import { AppstoreOutlined, BellOutlined, CalendarOutlined, ShoppingOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { Alert, Card, Col, Row, Skeleton, Statistic, Table, Typography } from 'antd';
import dayjs from 'dayjs';
import { Link } from 'react-router-dom';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { apiGet, errMsg } from '../api/client';
import StatusTag from '../components/StatusTag';

interface DashboardData {
  totalProducts: number;
  totalCategories: number;
  leadsToday: number;
  leads7d: number;
  leads30d: number;
  newLeads: number;
  pendingReviews: number;
  leadsByDay: { date: string; count: number }[];
  latestLeads: { _id: string; createdAt: string; type: string; fullName: string; phone: string; status: string; productRef?: { name: string } }[];
  topProducts: { _id: string; name: string; slug: string; viewCount: number; images?: { url: string }[] }[];
}

export default function Dashboard() {
  const q = useQuery({ queryKey: ['/admin/dashboard'], queryFn: () => apiGet<DashboardData>('/admin/dashboard'), refetchInterval: 60_000 });
  if (q.isError) return <Alert type="error" showIcon title={errMsg(q.error)} />;
  if (!q.data) return <Skeleton active paragraph={{ rows: 10 }} />;
  const d = q.data;

  const stat = (title: string, value: number, icon: React.ReactNode, color: string, to?: string) => (
    <Col xs={12} lg={6}>
      <Card styles={{ body: { padding: 20 } }}>
        <Statistic title={to ? <Link to={to}>{title}</Link> : title} value={value} prefix={icon} styles={{ content: { color } }} />
      </Card>
    </Col>
  );

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <Row gutter={[16, 16]}>
        {stat('Tổng sản phẩm', d.totalProducts, <ShoppingOutlined />, '#E8742A', '/products')}
        {stat('Danh mục', d.totalCategories, <AppstoreOutlined />, '#C95F1B', '/categories')}
        {stat('Lead mới hôm nay', d.leadsToday, <BellOutlined />, '#d46b08', '/leads')}
        {stat('Lead 30 ngày', d.leads30d, <CalendarOutlined />, '#389e0d', '/leads')}
      </Row>

      <Card title="Lead theo ngày (30 ngày gần nhất)" extra={<Typography.Text type="secondary">7 ngày: {d.leads7d} · Chưa xử lý: {d.newLeads} · Đánh giá chờ duyệt: {d.pendingReviews}</Typography.Text>}>
        <div style={{ height: 280 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={d.leadsByDay} margin={{ top: 8, right: 16, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F4F1EE" />
              <XAxis dataKey="date" tickFormatter={(v: string) => dayjs(v).format('DD/MM')} interval={4} fontSize={12} />
              <YAxis allowDecimals={false} fontSize={12} />
              <Tooltip labelFormatter={(v) => dayjs(String(v)).format('DD/MM/YYYY')} formatter={(v) => [v, 'Lead']} />
              <Line type="monotone" dataKey="count" stroke="#E8742A" strokeWidth={2.5} dot={{ r: 2 }} activeDot={{ r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Row gutter={[16, 16]}>
        <Col xs={24} xl={15}>
          <Card title="10 lead mới nhất" extra={<Link to="/leads">Xem tất cả</Link>}>
            <Table
              size="small"
              rowKey="_id"
              pagination={false}
              scroll={{ x: 'max-content' }}
              dataSource={d.latestLeads}
              columns={[
                { title: 'Thời gian', dataIndex: 'createdAt', render: (v: string) => dayjs(v).format('DD/MM HH:mm') },
                { title: 'Loại', dataIndex: 'type', render: (v: string) => <StatusTag status={v} /> },
                { title: 'Họ tên', dataIndex: 'fullName' },
                { title: 'SĐT', dataIndex: 'phone', render: (v: string) => <a href={`tel:${v}`}>{v}</a> },
                { title: 'Sản phẩm', dataIndex: 'productRef', render: (p?: { name: string }) => p?.name ?? '—', ellipsis: true },
                { title: 'Trạng thái', dataIndex: 'status', render: (v: string) => <StatusTag status={v} /> },
              ]}
              locale={{ emptyText: 'Chưa có lead nào' }}
            />
          </Card>
        </Col>
        <Col xs={24} xl={9}>
          <Card title="Top 5 sản phẩm xem nhiều">
            <Table
              size="small"
              rowKey="_id"
              pagination={false}
              dataSource={d.topProducts}
              showHeader={false}
              columns={[
                { dataIndex: 'images', width: 52, render: (im?: { url: string }[]) => (im?.[0] ? <img src={im[0].url} alt="" width={40} height={40} style={{ objectFit: 'cover', borderRadius: 6 }} /> : null) },
                { dataIndex: 'name', render: (n: string, r) => <Link to={`/products/${r._id}/edit`}>{n}</Link>, ellipsis: true },
                { dataIndex: 'viewCount', width: 80, align: 'right', render: (v: number) => <b>{v}</b> },
              ]}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
}
