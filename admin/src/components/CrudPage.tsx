import { EditOutlined, PlusOutlined, SortAscendingOutlined } from '@ant-design/icons';
import { useQueryClient } from '@tanstack/react-query';
import { App, Button, Drawer, Form, Space, Switch, type FormInstance, type TableProps } from 'antd';
import { useState, type ReactNode } from 'react';
import { apiDelete, apiPost, apiPut, errMsg, type Params } from '../api/client';
import ConfirmDelete from './ConfirmDelete';
import DataTable from './DataTable';
import SortModal from './SortModal';

/* eslint-disable @typescript-eslint/no-explicit-any */
interface Props {
  title: string;
  endpoint: string;
  columns: TableProps<any>['columns'];
  /** Nội dung form (các Form.Item). Nhận form instance và record đang sửa (undefined khi tạo mới) */
  renderForm: (form: FormInstance, record?: any) => ReactNode;
  initialValues?: Record<string, any>;
  /** Chuyển dữ liệu từ API -> giá trị form / từ form -> body gửi API */
  toForm?: (record: any) => any;
  toBody?: (values: any, record?: any) => any;
  createLabel?: string;
  searchPlaceholder?: string;
  drawerWidth?: number;
  /** Cho phép bật/tắt nhanh theo field boolean (vd 'isActive') */
  switchField?: string;
  switchTitle?: string;
  /** Có nút "Sắp xếp" (kéo thả); truyền label để hiển thị tên mỗi dòng */
  sortLabel?: (r: any) => string;
  sortFilter?: (r: any) => boolean;
  toolbar?: ReactNode;
  params?: Params;
  noCreate?: boolean;
  noDelete?: boolean;
  /** Điều kiện không cho xoá 1 dòng */
  canDelete?: (r: any) => boolean;
  extraActions?: (r: any) => ReactNode;
  transform?: (rows: any[]) => any[];
  pageSize?: number;
  pagination?: boolean;
  expandAll?: boolean;
  onSaved?: () => void;
  headerExtra?: ReactNode;
}

/** Trang CRUD chuẩn: bảng + drawer thêm/sửa + xoá + (tuỳ chọn) bật tắt, sắp xếp kéo thả. */
export default function CrudPage(props: Props) {
  const { title, endpoint, columns, renderForm, initialValues, toForm, toBody, createLabel = 'Thêm mới', searchPlaceholder, drawerWidth = 640, switchField, switchTitle = 'Hiển thị', sortLabel, sortFilter, toolbar, params, noCreate, noDelete, canDelete, extraActions } = props;
  const { message } = App.useApp();
  const qc = useQueryClient();
  const [form] = Form.useForm();
  const [drawer, setDrawer] = useState<{ record?: any } | null>(null);
  const [saving, setSaving] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);
  const refresh = () => qc.invalidateQueries({ queryKey: [endpoint] });

  const openDrawer = (record?: any) => {
    form.resetFields();
    form.setFieldsValue(record ? (toForm ? toForm(record) : record) : (initialValues ?? {}));
    setDrawer({ record });
  };

  const onFinish = async (v: any) => {
    setSaving(true);
    try {
      const body = toBody ? toBody(v, drawer?.record) : v;
      if (drawer?.record) await apiPut(`${endpoint}/${drawer.record._id}`, body);
      else await apiPost(endpoint, body);
      message.success('Đã lưu');
      setDrawer(null);
      refresh();
      props.onSaved?.();
    } catch (e) {
      message.error(errMsg(e));
    } finally {
      setSaving(false);
    }
  };

  const cols: TableProps<any>['columns'] = [
    ...(columns ?? []),
    ...(switchField
      ? [{
          title: switchTitle, dataIndex: switchField, width: 100, align: 'center' as const,
          render: (v: boolean, r: any) => (
            <Switch size="small" checked={!!v} onChange={async (c) => {
              try { await apiPut(`${endpoint}/${r._id}`, { [switchField]: c }); refresh(); } catch (e) { message.error(errMsg(e)); }
            }} />
          ),
        }]
      : []),
    {
      title: 'Thao tác', key: 'actions', width: 140, fixed: 'right' as const,
      render: (_: unknown, r: any) => (
        <Space size={4}>
          <Button size="small" icon={<EditOutlined />} onClick={() => openDrawer(r)} aria-label="Sửa" />
          {extraActions?.(r)}
          {!noDelete && <ConfirmDelete disabled={canDelete ? !canDelete(r) : false} onConfirm={async () => { await apiDelete(`${endpoint}/${r._id}`); refresh(); props.onSaved?.(); }} />}
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 8 }}>
        <h2 style={{ margin: 0 }}>{title}</h2>
        <Space>
          {props.headerExtra}
          {sortLabel && <Button icon={<SortAscendingOutlined />} onClick={() => setSortOpen(true)}>Sắp xếp</Button>}
          {!noCreate && <Button type="primary" icon={<PlusOutlined />} onClick={() => openDrawer()}>{createLabel}</Button>}
        </Space>
      </div>
      <DataTable endpoint={endpoint} columns={cols} params={params} searchPlaceholder={searchPlaceholder} toolbar={toolbar} transform={props.transform} pageSize={props.pageSize} pagination={props.pagination} expandAll={props.expandAll} />

      <Drawer open={!!drawer} onClose={() => setDrawer(null)} size={drawerWidth} title={drawer?.record ? `Sửa: ${title}` : createLabel} destroyOnHidden forceRender
        extra={<Space><Button onClick={() => setDrawer(null)}>Huỷ</Button><Button type="primary" loading={saving} onClick={() => form.submit()}>Lưu</Button></Space>}>
        <Form form={form} layout="vertical" onFinish={onFinish} initialValues={initialValues}>
          {renderForm(form, drawer?.record)}
        </Form>
      </Drawer>

      {sortLabel && <SortModal open={sortOpen} onClose={() => setSortOpen(false)} endpoint={endpoint} label={sortLabel} filter={sortFilter} />}
    </div>
  );
}

