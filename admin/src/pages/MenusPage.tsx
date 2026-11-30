import { DeleteOutlined, PlusOutlined, SaveOutlined } from '@ant-design/icons';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Alert, App, Button, Card, Checkbox, Col, Empty, Form, Input, Row, Select, Space, Spin, Tabs, Tree } from 'antd';
import type { DataNode } from 'antd/es/tree';
import { useEffect, useState } from 'react';
import { apiGet, apiList, apiPut, errMsg } from '../api/client';

/* eslint-disable @typescript-eslint/no-explicit-any */
interface Node {
  id: string;
  label: string;
  url?: string;
  type: 'link' | 'category' | 'page';
  refId?: string;
  isButton?: boolean;
  children: Node[];
}

let seq = 0;
const uid = () => `n${Date.now().toString(36)}${seq++}`;
const fromApi = (items: any[] = []): Node[] => items.map((i) => ({ id: uid(), label: i.label, url: i.url, type: i.type ?? 'link', refId: i.refId, isButton: !!i.isButton, children: fromApi(i.children) }));
const toApi = (nodes: Node[]): any[] => nodes.map((n, order) => ({ label: n.label, url: n.url, type: n.type, refId: n.type === 'link' ? undefined : n.refId, isButton: !!n.isButton, order, children: toApi(n.children) }));

function update(nodes: Node[], id: string, fn: (n: Node) => Node | null): Node[] {
  return nodes.flatMap((n) => {
    if (n.id === id) { const r = fn(n); return r ? [r] : []; }
    return [{ ...n, children: update(n.children, id, fn) }];
  });
}
const find = (nodes: Node[], id: string): Node | undefined => { for (const n of nodes) { if (n.id === id) return n; const c = find(n.children, id); if (c) return c; } };

function MenuEditor({ location }: { location: 'header' | 'footer' }) {
  const { message } = App.useApp();
  const qc = useQueryClient();
  const [tree, setTree] = useState<Node[]>([]);
  const [selected, setSelected] = useState<string>();
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm();

  const menu = useQuery({ queryKey: ['menu', location], queryFn: () => apiGet(`/admin/menus/${location}`), gcTime: 0 });
  const cats = useQuery({ queryKey: ['/admin/categories', 'menu-opts'], queryFn: async () => (await apiList('/admin/categories', { limit: 100 })).data });
  const pages = useQuery({ queryKey: ['/admin/pages', 'menu-opts'], queryFn: async () => (await apiList('/admin/pages', { limit: 100 })).data });

  useEffect(() => { if (menu.data) { setTree(fromApi(menu.data.items)); setDirty(false); setSelected(undefined); } }, [menu.data]);

  const sel = selected ? find(tree, selected) : undefined;
  useEffect(() => { if (sel) form.setFieldsValue({ ...sel, children: undefined }); else form.resetFields(); }, [selected]); // eslint-disable-line react-hooks/exhaustive-deps

  const change = (next: Node[]) => { setTree(next); setDirty(true); };
  const patch = (p: Partial<Node>) => selected && change(update(tree, selected, (n) => ({ ...n, ...p })));

  const toData = (nodes: Node[]): DataNode[] => nodes.map((n) => ({ key: n.id, title: <span>{n.label || '(chưa đặt tên)'}{n.isButton ? ' 🔘' : ''}{n.type !== 'link' ? <small style={{ color: '#888' }}> · {n.type === 'category' ? 'danh mục' : 'trang'}</small> : null}</span>, children: toData(n.children) }));

  const onDrop = (info: any) => {
    const dragKey = String(info.dragNode.key), dropKey = String(info.node.key);
    const dragged = find(tree, dragKey)!;
    const dropPos = info.node.pos.split('-');
    const dropRel = info.dropPosition - Number(dropPos[dropPos.length - 1]);
    let next = update(tree, dragKey, () => null);
    if (!info.dropToGap) {
      next = update(next, dropKey, (n) => ({ ...n, children: [dragged, ...n.children] })); // thả lên node = thành con
    } else {
      const insert = (list: Node[]): Node[] => {
        const idx = list.findIndex((n) => n.id === dropKey);
        if (idx >= 0) { const copy = [...list]; copy.splice(dropRel > 0 ? idx + 1 : idx, 0, dragged); return copy; }
        return list.map((n) => ({ ...n, children: insert(n.children) }));
      };
      next = insert(next);
    }
    change(next);
  };

  const add = (asChild: boolean) => {
    const n: Node = { id: uid(), label: 'Mục mới', url: '/', type: 'link', children: [] };
    if (asChild && selected) change(update(tree, selected, (p) => ({ ...p, children: [...p.children, n] })));
    else change([...tree, n]);
    setSelected(n.id);
  };

  const save = async () => {
    setSaving(true);
    try {
      await apiPut(`/admin/menus/${location}`, { items: toApi(tree) });
      message.success('Đã lưu menu');
      setDirty(false);
      qc.invalidateQueries({ queryKey: ['menu', location] });
    } catch (e) { message.error(errMsg(e)); } finally { setSaving(false); }
  };

  if (menu.isLoading) return <Spin />;
  return (
    <Row gutter={16}>
      <Col xs={24} md={11}>
        <Card title="Cấu trúc menu" extra={<Space><Button size="small" icon={<PlusOutlined />} onClick={() => add(false)}>Mục gốc</Button><Button size="small" disabled={!selected} onClick={() => add(true)}>+ Mục con</Button></Space>}>
          {tree.length ? <Tree draggable blockNode defaultExpandAll key={tree.length + ':' + JSON.stringify(tree.map((t) => t.children.length))} treeData={toData(tree)} selectedKeys={selected ? [selected] : []} onSelect={(k) => setSelected(k[0] as string)} onDrop={onDrop} /> : <Empty description="Menu trống" />}
          <Alert style={{ marginTop: 12 }} type="info" showIcon title="Kéo thả để đổi thứ tự; thả lên một mục để biến thành mục con." />
        </Card>
      </Col>
      <Col xs={24} md={13}>
        <Card title={sel ? 'Chỉnh sửa mục' : 'Chọn một mục để chỉnh sửa'} extra={sel && <Button danger size="small" icon={<DeleteOutlined />} onClick={() => { change(update(tree, sel.id, () => null)); setSelected(undefined); }}>Xoá mục</Button>}>
          {sel ? (
            <Form form={form} layout="vertical" onValuesChange={(v) => patch(v)}>
              <Form.Item name="label" label="Tên hiển thị" rules={[{ required: true }]}><Input /></Form.Item>
              <Form.Item name="type" label="Loại liên kết">
                <Select options={[{ value: 'link', label: 'Liên kết tự do' }, { value: 'category', label: 'Danh mục sản phẩm' }, { value: 'page', label: 'Trang tĩnh' }]} onChange={(t) => patch({ type: t, refId: undefined })} />
              </Form.Item>
              {sel.type === 'category' && (
                <Form.Item label="Chọn danh mục">
                  <Select value={sel.refId} showSearch optionFilterProp="label" options={(cats.data ?? []).map((c: any) => ({ value: c._id, label: c.name }))}
                    onChange={(id) => { const c = (cats.data ?? []).find((x: any) => x._id === id); patch({ refId: id, url: `/danh-muc-san-pham/${c.slug}/`, ...(sel.label === 'Mục mới' ? { label: c.name } : {}) }); form.setFieldsValue({ url: `/danh-muc-san-pham/${c.slug}/` }); }} />
                </Form.Item>
              )}
              {sel.type === 'page' && (
                <Form.Item label="Chọn trang">
                  <Select value={sel.refId} showSearch optionFilterProp="label" options={(pages.data ?? []).map((p: any) => ({ value: p._id, label: p.title }))}
                    onChange={(id) => { const p = (pages.data ?? []).find((x: any) => x._id === id); patch({ refId: id, url: `/${p.slug}/` }); form.setFieldsValue({ url: `/${p.slug}/` }); }} />
                </Form.Item>
              )}
              <Form.Item name="url" label="Đường dẫn (URL)" extra="VD: /lien-he/, https://..., tel:0902602202"><Input disabled={sel.type !== 'link'} /></Form.Item>
              <Form.Item name="isButton" valuePropName="checked"><Checkbox>Hiển thị dạng nút nổi bật (CTA, vd “BÁO GIÁ NGAY”)</Checkbox></Form.Item>
            </Form>
          ) : <Empty description="Chưa chọn mục nào" />}
        </Card>
      </Col>
      <Col span={24} style={{ marginTop: 16, textAlign: 'right' }}>
        <Space>
          {dirty && <span style={{ color: '#d46b08' }}>Có thay đổi chưa lưu</span>}
          <Button type="primary" icon={<SaveOutlined />} loading={saving} disabled={!dirty} onClick={save}>Lưu menu</Button>
        </Space>
      </Col>
    </Row>
  );
}

export default function MenusPage() {
  return (
    <div>
      <h2 style={{ marginTop: 0 }}>Menu</h2>
      <Tabs items={[{ key: 'header', label: 'Menu đầu trang (Header)', children: <MenuEditor location="header" /> }, { key: 'footer', label: 'Menu chân trang (Footer)', children: <MenuEditor location="footer" /> }]} destroyOnHidden />
    </div>
  );
}
