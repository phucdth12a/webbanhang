import { LockOutlined, UnlockOutlined } from '@ant-design/icons';
import { Button, Input } from 'antd';
import { useEffect, useState } from 'react';
import { toSlug } from '../lib/slug';

interface Props {
  id?: string;
  value?: string;
  onChange?: (v: string) => void;
  /** Giá trị nguồn (vd tên) để tự sinh slug khi chưa chỉnh tay. Bỏ trống (undefined) khi sửa bản ghi cũ để KHÔNG đổi URL. */
  from?: string;
  disabled?: boolean;
  prefix?: string;
}

/** Ô slug: tự sinh từ `from` cho đến khi người dùng sửa tay; khi sửa bản ghi cũ thì khoá sẵn. */
export default function SlugInput({ id, value, onChange, from, disabled, prefix }: Props) {
  const [auto, setAuto] = useState(!value);
  const [existing] = useState(!!value); // bản ghi cũ: không tự sinh lại

  useEffect(() => {
    if (auto && from !== undefined) onChange?.(toSlug(from));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [from, auto]);

  return (
    <Input
      id={id}
      value={value}
      disabled={disabled}
      addonBefore={prefix}
      onChange={(e) => {
        setAuto(false);
        onChange?.(toSlug(e.target.value));
      }}
      suffix={
        existing ? null : (
          <Button type="text" size="small" icon={auto ? <UnlockOutlined /> : <LockOutlined />} onClick={() => setAuto(!auto)} title={auto ? 'Đang tự sinh từ tên' : 'Đã chỉnh tay'} />
        )
      }
    />
  );
}
