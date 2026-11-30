import { Form, Input, Select } from 'antd';
import { useState } from 'react';
import CrudPage from '../components/CrudPage';
import RichEditor from '../components/RichEditor';

export default function Faqs() {
  const [group, setGroup] = useState<string>();
  return (
    <CrudPage
      title="Câu hỏi thường gặp (FAQ)"
      endpoint="/admin/faqs"
      createLabel="Thêm câu hỏi"
      switchField="isActive"
      switchTitle="Hiển thị"
      searchPlaceholder="Tìm câu hỏi"
      params={{ group }}
      sortLabel={(r) => `[${r.group}] ${r.question}`}
      initialValues={{ isActive: true, group: 'home' }}
      toolbar={<Select allowClear placeholder="Nhóm" style={{ width: 140 }} value={group} onChange={setGroup} options={[{ value: 'home', label: 'home' }]} />}
      columns={[
        { title: 'Câu hỏi', dataIndex: 'question', render: (q: string) => <b>{q}</b> },
        { title: 'Nhóm', dataIndex: 'group', width: 100 },
        { title: 'Thứ tự', dataIndex: 'order', width: 80 },
      ]}
      renderForm={() => (
        <>
          <Form.Item name="question" label="Câu hỏi" rules={[{ required: true, message: 'Vui lòng nhập câu hỏi' }]}><Input.TextArea rows={2} /></Form.Item>
          <Form.Item name="answer" label="Trả lời" rules={[{ required: true, message: 'Vui lòng nhập câu trả lời' }]}><RichEditor minHeight={180} /></Form.Item>
          <Form.Item name="group" label="Nhóm" extra="“home” = hiển thị ở trang chủ"><Input style={{ width: 200 }} /></Form.Item>
        </>
      )}
    />
  );
}
