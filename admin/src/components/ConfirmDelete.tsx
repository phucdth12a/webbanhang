import { DeleteOutlined } from '@ant-design/icons';
import { App, Button, Popconfirm } from 'antd';
import type { ReactNode } from 'react';
import { errMsg } from '../api/client';

interface Props {
  onConfirm: () => Promise<unknown>;
  title?: string;
  children?: ReactNode;
  size?: 'small' | 'middle';
  disabled?: boolean;
}

/** Nút xoá có xác nhận; lỗi từ API (vd 409) hiển thị bằng message. */
export default function ConfirmDelete({ onConfirm, title = 'Bạn chắc chắn muốn xoá?', children, size = 'small', disabled }: Props) {
  const { message } = App.useApp();
  return (
    <Popconfirm
      title={title}
      okText="Xoá"
      cancelText="Huỷ"
      okButtonProps={{ danger: true }}
      onConfirm={async () => {
        try {
          await onConfirm();
          message.success('Đã xoá');
        } catch (e) {
          message.error(errMsg(e));
        }
      }}
    >
      <Button size={size} danger icon={<DeleteOutlined />} disabled={disabled}>
        {children}
      </Button>
    </Popconfirm>
  );
}
