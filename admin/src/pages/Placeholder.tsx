import { Card, Result } from 'antd';

export default function Placeholder({ title }: { title: string }) {
  return (
    <Card>
      <Result status="info" title={title} subTitle="Trang này sẽ được xây dựng ở task tiếp theo." />
    </Card>
  );
}
