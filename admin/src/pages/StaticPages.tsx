import { Alert, Collapse, Form, Input, Select, Tag } from 'antd';
import CrudPage from '../components/CrudPage';
import RichEditor from '../components/RichEditor';
import SeoFields from '../components/SeoFields';
import SlugField from '../components/SlugField';
import StatusTag, { STATUS_OPTIONS } from '../components/StatusTag';
import { WEB_URL } from '../lib/slug';

/* eslint-disable @typescript-eslint/no-explicit-any */
export default function StaticPages() {
  return (
    <CrudPage
      title="Trang tĩnh"
      endpoint="/admin/pages"
      createLabel="Thêm trang"
      drawerWidth={900}
      searchPlaceholder="Tìm theo tiêu đề / slug"
      initialValues={{ status: 'published', sections: [] }}
      canDelete={(r) => !r.isSystem}
      columns={[
        { title: 'Tiêu đề', dataIndex: 'title', render: (t: string, r: any) => (<div><b>{t}</b>{r.isSystem && <Tag style={{ marginLeft: 8 }}>Hệ thống</Tag>}</div>) },
        { title: 'Đường dẫn', dataIndex: 'slug', render: (s: string) => <a href={`${WEB_URL}/${s}/`} target="_blank" rel="noreferrer">/{s}/</a> },
        { title: 'Trạng thái', dataIndex: 'status', width: 120, render: (s: string) => <StatusTag status={s} /> },
      ]}
      renderForm={(form, record) => (
        <>
          <Form.Item name="title" label="Tiêu đề (H1)" rules={[{ required: true, message: 'Vui lòng nhập tiêu đề' }]}><Input /></Form.Item>
          <Form.Item label="Slug" extra={record?.isSystem ? 'Trang hệ thống: không đổi được slug' : undefined}>
            {record?.isSystem ? <Input value={record.slug} disabled prefix="/" /> : <SlugField form={form} source="title" editing={!!record} prefix="/" label="" extra="" />}
          </Form.Item>
          <Form.Item name="subtitle" label="Dòng mô tả dưới tiêu đề"><Input.TextArea rows={2} /></Form.Item>
          <Form.Item name="content" label="Nội dung"><RichEditor minHeight={320} /></Form.Item>

          <Form.List name="sections">
            {(fields) =>
              fields.length ? (
                <Form.Item label="Các khối nội dung của trang">
                  <Collapse
                    items={fields.map((f) => {
                      const sec = form.getFieldValue(['sections', f.name]) ?? {};
                      return {
                        key: f.key,
                        forceRender: true,
                        label: <span><Tag color="blue">{sec.type}</Tag>{sec.title || sec.key}</span>,
                        children: (
                          <>
                            {['key', 'type', 'isActive', 'order'].map((k) => <Form.Item key={k} name={[f.name, k]} hidden><Input /></Form.Item>)}
                            <Form.Item name={[f.name, 'title']} label="Tiêu đề khối"><Input /></Form.Item>
                            <Form.Item name={[f.name, 'subtitle']} label="Phụ đề"><Input.TextArea rows={2} /></Form.Item>
                            {sec.type === 'html' ? (
                              <Form.Item name={[f.name, 'data', 'html']} label="Nội dung HTML"><RichEditor minHeight={200} /></Form.Item>
                            ) : (
                              <Alert type="info" showIcon title="Khối này lấy dữ liệu từ mục Ứng dụng & Giải pháp." />
                            )}
                          </>
                        ),
                      };
                    })}
                  />
                </Form.Item>
              ) : null
            }
          </Form.List>

          <Form.Item name="status" label="Trạng thái"><Select style={{ width: 180 }} options={STATUS_OPTIONS(['published', 'draft'])} /></Form.Item>
          <Collapse items={[{ key: 'seo', label: 'SEO', children: <SeoFields />, forceRender: true }]} />
        </>
      )}
    />
  );
}
