import { DeleteOutlined, PlusOutlined, SaveOutlined } from '@ant-design/icons';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Alert, App, Button, Card, Form, Input, Select, Skeleton, Space, Switch, Tabs } from 'antd';
import { useEffect, useState } from 'react';
import { apiGet, apiPut, errMsg } from '../api/client';
import ImagePicker from '../components/ImagePicker';
import SeoFields from '../components/SeoFields';
import SortableRows from '../components/SortableRows';

/* eslint-disable @typescript-eslint/no-explicit-any */
function StringList({ name, placeholder, addLabel, area }: { name: (string | number)[]; placeholder?: string; addLabel: string; area?: boolean }) {
  return (
    <Form.List name={name}>
      {(fields, { add, remove, move }) => (
        <>
          <SortableRows
            ids={fields.map((f) => f.key)}
            move={move}
            renderRow={(i) => {
              const f = fields[i];
              return (
                <Space align="start" style={{ width: '100%', marginBottom: 8 }}>
                  <Form.Item name={f.name} noStyle>{area ? <Input.TextArea rows={2} placeholder={placeholder} style={{ width: 520, maxWidth: '60vw' }} /> : <Input placeholder={placeholder} style={{ width: 520, maxWidth: '60vw' }} />}</Form.Item>
                  <Button type="text" danger icon={<DeleteOutlined />} onClick={() => remove(f.name)} aria-label="Xoá dòng" />
                </Space>
              );
            }}
          />
          <Button icon={<PlusOutlined />} onClick={() => add('')}>{addLabel}</Button>
        </>
      )}
    </Form.List>
  );
}

export default function SettingsPage() {
  const { message } = App.useApp();
  const qc = useQueryClient();
  const [form] = Form.useForm();
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const q = useQuery({ queryKey: ['/admin/settings'], queryFn: () => apiGet('/admin/settings'), gcTime: 0 });

  useEffect(() => {
    if (q.data) { form.setFieldsValue(q.data); setDirty(false); }
  }, [q.data, form]);

  useEffect(() => {
    const h = (e: BeforeUnloadEvent) => dirty && e.preventDefault();
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [dirty]);

  const onFinish = async (v: any) => {
    setSaving(true);
    try {
      await apiPut('/admin/settings', v);
      message.success('Đã lưu cài đặt – website sẽ cập nhật trong giây lát');
      setDirty(false);
      qc.invalidateQueries({ queryKey: ['/admin/settings'] });
    } catch (e) {
      message.error(errMsg(e));
    } finally {
      setSaving(false);
    }
  };

  if (q.isLoading) return <Skeleton active paragraph={{ rows: 10 }} />;
  const tab = (key: string, label: string, children: React.ReactNode) => ({ key, label, children, forceRender: true });

  return (
    <Form form={form} layout="vertical" onFinish={onFinish} onValuesChange={() => setDirty(true)} initialValues={{ emails: [], footer: { commitments: [] }, interestOptions: [], floatingButtons: { zalo: true, phone: true, messenger: false } }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 8 }}>
        <h2 style={{ margin: 0 }}>Cài đặt</h2>
        <Space>
          {dirty && <span style={{ color: '#d46b08' }}>Có thay đổi chưa lưu</span>}
          <Button type="primary" htmlType="submit" icon={<SaveOutlined />} loading={saving}>Lưu cài đặt</Button>
        </Space>
      </div>
      <Card>
        <Tabs
          items={[
            tab('general', 'Thông tin chung', (
              <>
                <Form.Item name="siteName" label="Tên website"><Input /></Form.Item>
                <Form.Item name="companyName" label="Tên công ty"><Input /></Form.Item>
                <Form.Item name="tagline" label="Khẩu hiệu (hiện ở top bar)"><Input /></Form.Item>
                <Form.Item name="topBarText" label="Văn bản top bar (tuỳ chọn)"><Input /></Form.Item>
                <Form.Item name="logo" label="Logo"><ImagePicker /></Form.Item>
                <Form.Item name="favicon" label="Favicon"><ImagePicker /></Form.Item>
                <Form.Item name="website" label="Website"><Input /></Form.Item>
              </>
            )),
            tab('contact', 'Liên hệ', (
              <>
                <Form.Item name="address" label="Địa chỉ"><Input.TextArea rows={2} /></Form.Item>
                <Space size={16} wrap align="start">
                  <Form.Item name="hotline" label="Hotline"><Input style={{ width: 220 }} placeholder="0902 602 202" /></Form.Item>
                  <Form.Item name="zalo" label="Số Zalo" extra="Dùng cho nút Chat Zalo"><Input style={{ width: 220 }} placeholder="0902602202" /></Form.Item>
                  <Form.Item name="salesContact" label="Phụ trách kinh doanh"><Input style={{ width: 220 }} /></Form.Item>
                </Space>
                <Form.Item name="emails" label="Email"><Select mode="tags" tokenSeparators={[',', ' ']} open={false} placeholder="Nhập email rồi Enter" /></Form.Item>
                <Form.Item name="workingHours" label="Giờ làm việc"><Input /></Form.Item>
                <Form.Item name="mapEmbedUrl" label="Google Map (URL nhúng iframe)" extra="Google Maps → Chia sẻ → Nhúng bản đồ → copy giá trị src"><Input /></Form.Item>
                <Space size={16} wrap>
                  <Form.Item name={['socials', 'facebook']} label="Facebook"><Input style={{ width: 280 }} /></Form.Item>
                  <Form.Item name={['socials', 'instagram']} label="Instagram"><Input style={{ width: 280 }} /></Form.Item>
                  <Form.Item name={['socials', 'youtube']} label="YouTube"><Input style={{ width: 280 }} /></Form.Item>
                </Space>
              </>
            )),
            tab('footer', 'Footer', (
              <>
                <Form.Item name={['footer', 'description']} label="Mô tả công ty (chân trang)"><Input.TextArea rows={4} /></Form.Item>
                <Form.Item label="Cam kết vàng" extra="Mỗi dòng 1 cam kết, kéo thả để sắp xếp"><StringList name={['footer', 'commitments']} placeholder="VD: 100% Sản phẩm chính hãng" addLabel="Thêm cam kết" /></Form.Item>
                <Form.Item name={['footer', 'copyright']} label="Dòng bản quyền"><Input /></Form.Item>
              </>
            )),
            tab('floating', 'Nút nổi', (
              <>
                <Form.Item name={['floatingButtons', 'zalo']} label="Nút Chat Zalo" valuePropName="checked"><Switch /></Form.Item>
                <Form.Item name={['floatingButtons', 'phone']} label="Nút Gọi điện" valuePropName="checked"><Switch /></Form.Item>
                <Form.Item name={['floatingButtons', 'messenger']} label="Nút Messenger (chưa hỗ trợ trên giao diện)" valuePropName="checked"><Switch /></Form.Item>
              </>
            )),
            tab('seo', 'SEO mặc định', (<><Alert type="info" showIcon style={{ marginBottom: 16 }} title="Dùng cho trang chủ và các trang chưa có SEO riêng." /><SeoFields name="defaultSeo" /></>)),
            tab('scripts', 'Mã nhúng', (
              <>
                <Alert type="warning" showIcon style={{ marginBottom: 16 }} title="Chỉ dán mã từ nguồn tin cậy (Google Analytics, Facebook Pixel...). Hệ thống chỉ chạy các thẻ <script>." />
                <Form.Item name={['scripts', 'head']} label="Mã chèn đầu trang (head)"><Input.TextArea rows={7} style={{ fontFamily: 'monospace' }} placeholder="<script async src=...></script>" /></Form.Item>
                <Form.Item name={['scripts', 'body']} label="Mã chèn cuối trang (body)"><Input.TextArea rows={7} style={{ fontFamily: 'monospace' }} /></Form.Item>
              </>
            )),
            tab('interest', 'Thiết bị quan tâm (form)', (
              <Form.Item label="Danh sách lựa chọn trong form Liên hệ / Báo giá" extra="Kéo thả để sắp xếp"><StringList name={['interestOptions']} placeholder="VD: Thanh khử tĩnh điện" addLabel="Thêm lựa chọn" /></Form.Item>
            )),
            tab('texts', 'Nội dung khác', (
              <>
                <Alert type="info" showIcon style={{ marginBottom: 16 }} title="Để trống = dùng nội dung mặc định của website." />
                <h4>Hộp tư vấn ở trang sản phẩm</h4>
                <Form.Item name={['texts', 'productCtaTitle']} label="Tiêu đề"><Input placeholder="Tư Vấn Kỹ Thuật & Báo Giá Chính Hãng" /></Form.Item>
                <Form.Item name={['texts', 'productCtaDescription']} label="Mô tả"><Input.TextArea rows={2} /></Form.Item>
                <Form.Item label="Các gạch đầu dòng cam kết"><StringList name={['texts', 'productCtaBullets']} addLabel="Thêm dòng" placeholder="VD: 100% Sản phẩm chính hãng" /></Form.Item>
                <h4>Trang Liên hệ</h4>
                <Form.Item name={['texts', 'contactFormTitle']} label="Tiêu đề form"><Input placeholder="Gửi Yêu Cầu Tư Vấn & Khảo Sát" /></Form.Item>
                <Form.Item name={['texts', 'contactFormIntro']} label="Mô tả form"><Input.TextArea rows={2} /></Form.Item>
                <h4>Trang Báo giá</h4>
                <Form.Item name={['texts', 'quoteFormTitle']} label="Tiêu đề form"><Input placeholder="Gửi Yêu Cầu Báo Giá" /></Form.Item>
                <Form.Item name={['texts', 'quoteFormIntro']} label="Mô tả form"><Input.TextArea rows={2} /></Form.Item>
                <h4>Sau khi gửi form</h4>
                <Form.Item name={['texts', 'leadSuccessMessage']} label="Lời cảm ơn"><Input placeholder="Chúng tôi sẽ phản hồi trong vòng 15 phút." /></Form.Item>
              </>
            )),
          ]}
        />
      </Card>
    </Form>
  );
}
