import { Form, Input, Switch } from 'antd';
import ImagePicker from './ImagePicker';

/** Nhóm field SEO, lưu ở form dưới khoá `seo`. */
export default function SeoFields({ name = 'seo' }: { name?: string }) {
  return (
    <>
      <Form.Item name={[name, 'metaTitle']} label="Meta title" extra="Nên ≤ 60 ký tự">
        <Input showCount maxLength={120} />
      </Form.Item>
      <Form.Item name={[name, 'metaDescription']} label="Meta description" extra="Nên ≤ 160 ký tự">
        <Input.TextArea rows={3} showCount maxLength={320} />
      </Form.Item>
      <Form.Item name={[name, 'ogImage']} label="Ảnh chia sẻ (og:image)">
        <ImagePicker />
      </Form.Item>
      <Form.Item name={[name, 'canonical']} label="Canonical URL">
        <Input placeholder="Để trống = URL mặc định" />
      </Form.Item>
      <Form.Item name={[name, 'noindex']} label="Không cho Google lập chỉ mục (noindex)" valuePropName="checked">
        <Switch />
      </Form.Item>
    </>
  );
}
