import { Form, type FormInstance } from 'antd';
import SlugInput from './SlugInput';

interface Props {
  form: FormInstance;
  /** Tên field nguồn để tự sinh slug (mặc định "name") */
  source?: string;
  /** true khi sửa bản ghi cũ: không tự đổi slug */
  editing?: boolean;
  prefix?: string;
  label?: string;
  extra?: string;
}

export default function SlugField({ form, source = 'name', editing, prefix, label = 'Slug (URL)', extra = 'Tự sinh từ tên khi tạo mới, có thể chỉnh tay' }: Props) {
  const from = Form.useWatch(source, form);
  return (
    <Form.Item name="slug" label={label} extra={extra}>
      <SlugInput from={editing ? undefined : from} prefix={prefix} />
    </Form.Item>
  );
}
