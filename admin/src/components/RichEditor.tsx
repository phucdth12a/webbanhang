import { BoldOutlined, CodeOutlined, ItalicOutlined, LinkOutlined, OrderedListOutlined, PictureOutlined, RedoOutlined, TableOutlined, UnderlineOutlined, UndoOutlined, UnorderedListOutlined } from '@ant-design/icons';
import Image from '@tiptap/extension-image';
import { Table, TableCell, TableHeader, TableRow } from '@tiptap/extension-table';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Button, Divider, Input, Space, Tooltip } from 'antd';
import { useEffect, useState } from 'react';
import MediaLibrary from './MediaLibrary';

interface Props {
  value?: string;
  onChange?: (html: string) => void;
  minHeight?: number;
}

/** Trình soạn thảo HTML (Tiptap) – chèn ảnh từ thư viện, bảng, link; có chế độ sửa HTML thô. */
export default function RichEditor({ value, onChange, minHeight = 260 }: Props) {
  const [mediaOpen, setMediaOpen] = useState(false);
  const [source, setSource] = useState(false);

  const editor = useEditor({
    extensions: [StarterKit.configure({ link: { openOnClick: false } }), Image, Table.configure({ resizable: false }), TableRow, TableHeader, TableCell],
    content: value || '',
    onUpdate: ({ editor }) => onChange?.(editor.isEmpty ? '' : editor.getHTML()),
  });

  // đồng bộ khi form set giá trị từ ngoài (vd nạp dữ liệu sản phẩm)
  useEffect(() => {
    if (editor && value !== undefined && value !== (editor.isEmpty ? '' : editor.getHTML())) {
      editor.commands.setContent(value || '', { emitUpdate: false });
    }
  }, [value, editor]);

  if (!editor) return null;
  const btn = (title: string, icon: React.ReactNode, onClick: () => void, active = false) => (
    <Tooltip title={title}>
      <Button size="small" type={active ? 'primary' : 'text'} icon={icon} onClick={onClick} aria-label={title} />
    </Tooltip>
  );

  const setLink = () => {
    const prev = editor.getAttributes('link').href as string | undefined;
    const url = window.prompt('Địa chỉ liên kết (để trống để gỡ link)', prev ?? 'https://');
    if (url === null) return;
    if (url === '') editor.chain().focus().unsetLink().run();
    else editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
  };

  return (
    <div style={{ border: '1px solid #d0d9e5', borderRadius: 8, overflow: 'hidden' }}>
      <Space size={2} wrap style={{ padding: '6px 8px', background: '#f7f9fc', borderBottom: '1px solid #d0d9e5', width: '100%' }}>
        {btn('Hoàn tác', <UndoOutlined />, () => editor.chain().focus().undo().run())}
        {btn('Làm lại', <RedoOutlined />, () => editor.chain().focus().redo().run())}
        <Divider orientation="vertical" />
        {btn('Đậm', <BoldOutlined />, () => editor.chain().focus().toggleBold().run(), editor.isActive('bold'))}
        {btn('Nghiêng', <ItalicOutlined />, () => editor.chain().focus().toggleItalic().run(), editor.isActive('italic'))}
        {btn('Gạch chân', <UnderlineOutlined />, () => editor.chain().focus().toggleUnderline().run(), editor.isActive('underline'))}
        <Divider orientation="vertical" />
        <Button size="small" type={editor.isActive('heading', { level: 2 }) ? 'primary' : 'text'} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>H2</Button>
        <Button size="small" type={editor.isActive('heading', { level: 3 }) ? 'primary' : 'text'} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}>H3</Button>
        {btn('Danh sách', <UnorderedListOutlined />, () => editor.chain().focus().toggleBulletList().run(), editor.isActive('bulletList'))}
        {btn('Danh sách số', <OrderedListOutlined />, () => editor.chain().focus().toggleOrderedList().run(), editor.isActive('orderedList'))}
        <Divider orientation="vertical" />
        {btn('Liên kết', <LinkOutlined />, setLink, editor.isActive('link'))}
        {btn('Chèn ảnh từ thư viện', <PictureOutlined />, () => setMediaOpen(true))}
        {btn('Chèn bảng 3x3', <TableOutlined />, () => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run())}
        <Divider orientation="vertical" />
        {btn('Sửa HTML', <CodeOutlined />, () => setSource(!source), source)}
      </Space>
      {source ? (
        <Input.TextArea value={value} onChange={(e) => onChange?.(e.target.value)} autoSize={{ minRows: 10 }} style={{ border: 0, fontFamily: 'monospace', borderRadius: 0 }} />
      ) : (
        <EditorContent editor={editor} className="rich-editor" style={{ minHeight }} />
      )}
      <MediaLibrary open={mediaOpen} onClose={() => setMediaOpen(false)} onSelect={(items) => items.forEach((m) => editor.chain().focus().setImage({ src: m.url, alt: m.alt || '' }).run())} multiple />
    </div>
  );
}
