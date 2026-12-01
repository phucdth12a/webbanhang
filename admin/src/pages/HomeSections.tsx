import { DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import { Alert, Button, Form, Input, InputNumber, Select, Space, Tag } from 'antd';
import { useBrandSlugOptions, useProductSlugOptions } from '../api/lookups';
import CrudPage from '../components/CrudPage';
import ImagePicker from '../components/ImagePicker';
import RichEditor from '../components/RichEditor';
import SortableRows from '../components/SortableRows';
import { WEB_URL } from '../lib/slug';

/* eslint-disable @typescript-eslint/no-explicit-any */
const TYPE_LABEL: Record<string, string> = {
  hero_slider: 'Slider (banner)', intro: 'Giới thiệu', category_grid: 'Lưới danh mục', cta_band: 'Dải CTA', featured_products: 'Sản phẩm tiêu biểu',
  brand_block: 'Khối thương hiệu', applications: 'Ứng dụng thực tế', faq: 'Câu hỏi thường gặp',
};

function Buttons({ name }: { name: (string | number)[] }) {
  return (
    <Form.List name={name}>
      {(fields, { add, remove, move }) => (
        <>
          <SortableRows ids={fields.map((f) => f.key)} move={move} renderRow={(i) => {
            const f = fields[i];
            return (
              <Space align="start" wrap style={{ marginBottom: 8 }}>
                <Form.Item name={[f.name, 'label']} noStyle><Input placeholder="Chữ trên nút" style={{ width: 190 }} /></Form.Item>
                <Form.Item name={[f.name, 'url']} noStyle><Input placeholder="/lien-he/ hoặc tel:" style={{ width: 160 }} /></Form.Item>
                <Form.Item name={[f.name, 'style']} noStyle><Select style={{ width: 100 }} options={[{ value: 'white', label: 'Trắng' }, { value: 'outline', label: 'Viền' }]} /></Form.Item>
                <Button type="text" danger icon={<DeleteOutlined />} onClick={() => remove(f.name)} aria-label="Xoá nút" />
              </Space>
            );
          }} />
          <Button icon={<PlusOutlined />} onClick={() => add({ label: '', url: '', style: 'white' })}>Thêm nút</Button>
        </>
      )}
    </Form.List>
  );
}

function ApplicationItems() {
  return (
    <Form.List name={['data', 'items']}>
      {(fields, { add, remove, move }) => (
        <>
          <SortableRows ids={fields.map((f) => f.key)} move={move} renderRow={(i) => {
            const f = fields[i];
            return (
              <div style={{ border: '1px solid #ECE8E4', borderRadius: 8, padding: 10, marginBottom: 8 }}>
                <Form.Item name={[f.name, 'title']} noStyle><Input placeholder="Tiêu đề thẻ" style={{ marginBottom: 6 }} /></Form.Item>
                <Form.Item name={[f.name, 'summary']} noStyle><Input.TextArea rows={2} placeholder="Mô tả ngắn" /></Form.Item>
                <Button type="link" danger size="small" icon={<DeleteOutlined />} onClick={() => remove(f.name)}>Xoá thẻ</Button>
              </div>
            );
          }} />
          <Button icon={<PlusOutlined />} onClick={() => add({ title: '', summary: '' })}>Thêm thẻ</Button>
        </>
      )}
    </Form.List>
  );
}

function SectionFields({ type }: { type: string }) {
  const prods = useProductSlugOptions();
  const brands = useBrandSlugOptions();
  switch (type) {
    case 'hero_slider':
      return (<>
        <Alert type="info" showIcon style={{ marginBottom: 16 }} title="Nội dung các slide được quản lý ở mục Trang chủ → Banner / Slider." />
        <Form.Item name={['data', 'autoplayMs']} label="Thời gian chuyển slide (ms)"><InputNumber min={2000} step={500} style={{ width: 160 }} /></Form.Item>
      </>);
    case 'intro':
      return <Form.Item name={['data', 'html']} label="Nội dung giới thiệu"><RichEditor minHeight={200} /></Form.Item>;
    case 'category_grid':
      return (<>
        <Alert type="info" showIcon style={{ marginBottom: 16 }} title="Danh mục hiển thị là các danh mục bật “Hiển thị ở trang chủ” (mục Danh mục)." />
        <Form.Item name={['data', 'limit']} label="Số danh mục tối đa"><InputNumber min={1} max={20} /></Form.Item>
      </>);
    case 'cta_band':
      return (<>
        <Form.Item name={['data', 'description']} label="Mô tả"><Input.TextArea rows={3} /></Form.Item>
        <Form.Item name={['data', 'image']} label="Ảnh nền mờ"><ImagePicker /></Form.Item>
        <Form.Item label="Nút bấm" extra="Nút có địa chỉ “tel:” sẽ tự dùng hotline trong Cài đặt"><Buttons name={['data', 'buttons']} /></Form.Item>
      </>);
    case 'featured_products':
      return (<>
        <Form.Item name={['data', 'limit']} label="Số sản phẩm hiển thị"><InputNumber min={1} max={24} /></Form.Item>
        <Form.Item name={['data', 'featuredSlugs']} label="Chọn sản phẩm (theo thứ tự)" extra="Để trống = tự lấy các sản phẩm đánh dấu “nổi bật”">
          <Select mode="multiple" allowClear options={prods.options} loading={prods.loading} optionFilterProp="label" placeholder="Chọn sản phẩm" />
        </Form.Item>
        <Space wrap>
          <Form.Item name={['data', 'buttonLabel']} label="Chữ nút xem thêm"><Input style={{ width: 200 }} /></Form.Item>
          <Form.Item name={['data', 'buttonUrl']} label="Liên kết nút"><Input style={{ width: 200 }} /></Form.Item>
        </Space>
      </>);
    case 'brand_block':
      return (<>
        <Form.Item name={['data', 'brandSlug']} label="Thương hiệu"><Select allowClear options={brands.options} loading={brands.loading} /></Form.Item>
        <Form.Item name={['data', 'limit']} label="Số sản phẩm"><InputNumber min={1} max={12} /></Form.Item>
        <Form.Item name={['data', 'productSlugs']} label="Chọn sản phẩm (theo thứ tự)" extra="Để trống = lấy sản phẩm của thương hiệu">
          <Select mode="multiple" allowClear options={prods.options} loading={prods.loading} optionFilterProp="label" />
        </Form.Item>
      </>);
    case 'applications':
      return (<>
        <Form.Item name={['data', 'limit']} label="Số thẻ tối đa"><InputNumber min={1} max={12} /></Form.Item>
        <Form.Item label="Các thẻ ứng dụng" extra="Để trống = lấy từ mục Ứng dụng & Giải pháp"><ApplicationItems /></Form.Item>
      </>);
    case 'faq':
      return (<>
        <Form.Item name={['data', 'group']} label="Nhóm FAQ"><Input style={{ width: 200 }} /></Form.Item>
        <Form.Item name={['data', 'limit']} label="Số câu hỏi tối đa"><InputNumber min={1} max={30} /></Form.Item>
      </>);
    default:
      return null;
  }
}

export default function HomeSections() {
  return (
    <CrudPage
      title="Các khối trang chủ"
      endpoint="/admin/home-sections"
      noCreate
      noDelete
      pagination={false}
      pageSize={20}
      drawerWidth={760}
      switchField="isActive"
      switchTitle="Hiển thị"
      sortLabel={(r) => `${TYPE_LABEL[r.type] ?? r.type}${r.title ? ` — ${r.title}` : ''}`}
      headerExtra={<Button href={WEB_URL} target="_blank">Xem trước trang chủ</Button>}
      toBody={(v, rec) => ({ ...v, data: { ...(rec?.data ?? {}), ...(v.data ?? {}) } })}
      columns={[
        { title: '#', dataIndex: 'order', width: 60 },
        { title: 'Loại khối', dataIndex: 'type', render: (t: string) => <Tag color="blue">{TYPE_LABEL[t] ?? t}</Tag> },
        { title: 'Tiêu đề', dataIndex: 'title', render: (t: string, r: any) => (<div><b>{t || '—'}</b><div style={{ color: '#888', fontSize: 12 }}>{r.subtitle}</div></div>) },
      ]}
      renderForm={(_form, record) => (
        <>
          <Form.Item name={['data', 'kicker']} label="Dòng nhỏ phía trên tiêu đề (kicker)"><Input /></Form.Item>
          <Form.Item name="title" label="Tiêu đề"><Input /></Form.Item>
          <Form.Item name="subtitle" label="Phụ đề"><Input.TextArea rows={2} /></Form.Item>
          {record && <SectionFields type={record.type} />}
        </>
      )}
    />
  );
}
