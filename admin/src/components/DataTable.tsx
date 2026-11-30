import { ReloadOutlined, SearchOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { Button, Input, Space, Table, type TableProps } from 'antd';
import { useEffect, useState, type Key, type ReactNode } from 'react';
import { apiList, type Params } from '../api/client';

interface Props<T> {
  /** Đường dẫn API, vd "/admin/products". Cũng là khoá cache để invalidate. */
  endpoint: string;
  columns: TableProps<T>['columns'];
  /** Tham số lọc bên ngoài (vd {status:'published'}); đổi → về trang 1 */
  params?: Params;
  searchPlaceholder?: string;
  /** Các control lọc / nút hành động hiển thị cạnh ô tìm kiếm */
  toolbar?: ReactNode;
  selectable?: boolean;
  onSelectionChange?: (keys: Key[]) => void;
  pageSize?: number;
  pagination?: boolean;
  rowKey?: string;
  refetchInterval?: number;
  /** Biến đổi dữ liệu trước khi hiển thị (vd dựng cây) */
  transform?: (rows: T[]) => T[];
  expandAll?: boolean;
}

/** Bảng dữ liệu phân trang / tìm kiếm phía server. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function DataTable<T extends Record<string, any>>({ endpoint, columns, params, searchPlaceholder = 'Tìm kiếm...', toolbar, selectable, onSelectionChange, pageSize = 20, pagination = true, rowKey = '_id', refetchInterval, transform, expandAll }: Props<T>) {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(pageSize);
  const [q, setQ] = useState('');
  const [selected, setSelected] = useState<Key[]>([]);
  const [expanded, setExpanded] = useState<Key[] | null>(null); // null = mở hết (khi expandAll)
  const paramsKey = JSON.stringify(params ?? {});

  // đổi bộ lọc / từ khoá → về trang 1 (điều chỉnh state ngay trong render, không dùng effect)
  const filterKey = `${paramsKey}|${q}`;
  const [prevKey, setPrevKey] = useState(filterKey);
  if (prevKey !== filterKey) {
    setPrevKey(filterKey);
    setPage(1);
  }

  const query = useQuery({
    queryKey: [endpoint, { page, limit, q, params: paramsKey }],
    queryFn: () => apiList<T>(endpoint, { page, limit, q: q || undefined, ...params }),
    placeholderData: (prev) => prev,
    refetchInterval,
  });

  // xoá chọn khi dữ liệu đổi
  const [prevData, setPrevData] = useState(query.data);
  if (prevData !== query.data) {
    setPrevData(query.data);
    setSelected([]);
  }
  useEffect(() => {
    onSelectionChange?.([]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query.data]);

  const rows = transform && query.data ? transform(query.data.data) : query.data?.data;

  return (
    <div>
      <Space wrap style={{ marginBottom: 16, width: '100%' }}>
        <Input.Search placeholder={searchPlaceholder} allowClear enterButton={<SearchOutlined />} onSearch={setQ} style={{ width: 280 }} />
        {toolbar}
        <Button icon={<ReloadOutlined />} onClick={() => query.refetch()} loading={query.isFetching && !query.isLoading} aria-label="Tải lại" />
      </Space>
      <Table<T>
        rowKey={rowKey}
        columns={columns}
        dataSource={rows}
        expandable={expandAll ? { expandedRowKeys: expanded ?? parentKeys(rows, rowKey), onExpandedRowsChange: (k) => setExpanded([...k]) } : undefined}
        loading={query.isLoading || query.isFetching}
        scroll={{ x: 'max-content' }}
        rowSelection={selectable ? { selectedRowKeys: selected, onChange: (k) => { setSelected(k); onSelectionChange?.(k); } } : undefined}
        pagination={
          pagination
            ? { current: page, pageSize: limit, total: query.data?.meta.total ?? 0, showSizeChanger: true, showTotal: (t) => `${t} bản ghi`, onChange: (p, s) => { setPage(p); setLimit(s); } }
            : false
        }
      />
    </div>
  );
}

/* eslint-disable @typescript-eslint/no-explicit-any */
function parentKeys(rows: any[] | undefined, rowKey: string): Key[] {
  const out: Key[] = [];
  const walk = (list: any[]) => list.forEach((r) => { if (r.children?.length) { out.push(r[rowKey]); walk(r.children); } });
  walk(rows ?? []);
  return out;
}
