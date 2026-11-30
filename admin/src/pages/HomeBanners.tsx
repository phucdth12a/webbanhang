import { DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import { Button, Form, Input, Select, Space } from 'antd';
import CrudPage from '../components/CrudPage';
import ImagePicker from '../components/ImagePicker';
import SortableRows from '../components/SortableRows';
import { WEB_URL } from '../lib/slug';

/* eslint-disable @typescript-eslint/no-explicit-any */
export default function HomeBanners() {
  return (
    <CrudPage
      title="Banner / Slider trang chủ"
      endpoint="/admin/banners"
      createLabel="Thêm slide"
      drawerWidth={720}
      switchField="isActive"
      switchTitle="Hiển thị"
      sortLabel={(r) => r.title}
      initialValues={{ isActive: true, buttons: [] }}
      headerExtra={<Button href={WEB_URL} target="_blank">Xem trước trang chủ</Button>}
      columns={[
        { title: 'Ảnh', dataIndex: 'image', width: 130, render: (u?: string) => (u ? <img src={u} alt="" width={110} height={44} style={{ objectFit: 'cover', borderRadius: 6 }} /> : null) },
        { title: 'Tiêu đề', dataIndex: 'title', render: (t: string, r: any) => (<div><b>{t}</b><div style={{ color: '#888', fontSize: 12 }}>{r.badge}</div></div>) },
        { title: 'Nút', dataIndex: 'buttons', render: (b: any[]) => (b ?? []).map((x) => x.label).join(' · ') },
      ]}
      renderForm={() => (
        <>
          <Form.Item name="title" label="Tiêu đề (H1/H2)" rules={[{ required: true, message: 'Vui lòng nhập tiêu đề' }]}><Input.TextArea rows={2} /></Form.Item>
          <Form.Item name="badge" label="Dòng nhỏ phía trên (badge)"><Input /></Form.Item>
          <Form.Item name="description" label="Mô tả"><Input.TextArea rows={3} /></Form.Item>
          <Form.Item name="image" label="Ảnh nền (desktop)"><ImagePicker /></Form.Item>
          <Form.Item name="imageMobile" label="Ảnh nền (mobile, tuỳ chọn)"><ImagePicker /></Form.Item>
          <Form.Item label="Nút bấm">
            <Form.List name="buttons">
              {(fields, { add, remove, move }) => (
                <>
                  <SortableRows
                    ids={fields.map((f) => f.key)}
                    move={move}
                    renderRow={(i) => {
                      const f = fields[i];
                      return (
                        <Space align="start" wrap style={{ marginBottom: 8 }}>
                          <Form.Item name={[f.name, 'label']} noStyle rules={[{ required: true }]}><Input placeholder="Chữ trên nút" style={{ width: 180 }} /></Form.Item>
                          <Form.Item name={[f.name, 'url']} noStyle rules={[{ required: true }]}><Input placeholder="/bao-gia/" style={{ width: 170 }} /></Form.Item>
                          <Form.Item name={[f.name, 'style']} noStyle initialValue="primary"><Select style={{ width: 110 }} options={[{ value: 'primary', label: 'Đặc' }, { value: 'outline', label: 'Viền' }]} /></Form.Item>
                          <Button type="text" danger icon={<DeleteOutlined />} onClick={() => remove(f.name)} aria-label="Xoá nút" />
                        </Space>
                      );
                    }}
                  />
                  <Button icon={<PlusOutlined />} onClick={() => add({ label: '', url: '', style: 'primary' })}>Thêm nút</Button>
                </>
              )}
            </Form.List>
          </Form.Item>
        </>
      )}
    />
  );
}
