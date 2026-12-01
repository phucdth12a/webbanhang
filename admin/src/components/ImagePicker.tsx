import { CloseCircleFilled, HolderOutlined, PictureOutlined, PlusOutlined } from '@ant-design/icons';
import { closestCenter, DndContext, type DragEndEvent } from '@dnd-kit/core';
import { arrayMove, rectSortingStrategy, SortableContext, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Button, Input } from 'antd';
import { useState } from 'react';
import MediaLibrary from './MediaLibrary';

const box = { width: 104, height: 104, borderRadius: 8, border: '1px dashed #DDD6CF', display: 'grid', placeItems: 'center', background: '#fafcff', overflow: 'hidden', position: 'relative' as const };

/** Chọn 1 ảnh (value: string URL). Dùng được trực tiếp trong Form.Item. */
export default function ImagePicker({ value, onChange }: { value?: string; onChange?: (v?: string) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
        <button type="button" onClick={() => setOpen(true)} style={{ ...box, cursor: 'pointer', padding: 0 }} aria-label="Chọn ảnh">
          {value ? <img src={value} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <PictureOutlined style={{ fontSize: 24, color: '#999' }} />}
        </button>
        <div style={{ flex: 1, minWidth: 0 }}>
          <Input value={value} onChange={(e) => onChange?.(e.target.value || undefined)} placeholder="URL ảnh" />
          <div style={{ marginTop: 6, display: 'flex', gap: 6 }}>
            <Button size="small" onClick={() => setOpen(true)}>Chọn từ thư viện</Button>
            {value && <Button size="small" danger onClick={() => onChange?.(undefined)}>Bỏ ảnh</Button>}
          </div>
        </div>
      </div>
      <MediaLibrary open={open} onClose={() => setOpen(false)} onSelect={(items) => onChange?.(items[0]?.url)} />
    </div>
  );
}

export interface ImageValue {
  url: string;
  alt?: string;
}

function Thumb({ id, img, onRemove, onAlt }: { id: string; img: ImageValue; onRemove: () => void; onAlt: (alt: string) => void }) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id });
  return (
    <div ref={setNodeRef} style={{ width: 104, transform: CSS.Transform.toString(transform), transition }}>
      <div style={box}>
        <img src={img.url} alt={img.alt || ''} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        <span {...attributes} {...listeners} style={{ position: 'absolute', left: 4, bottom: 4, background: 'rgba(0,0,0,.55)', color: '#fff', borderRadius: 4, padding: '0 4px', cursor: 'grab' }} aria-label="Kéo để sắp xếp">
          <HolderOutlined />
        </span>
        <button type="button" onClick={onRemove} aria-label="Xoá ảnh" style={{ position: 'absolute', top: 2, right: 2, border: 0, background: 'transparent', cursor: 'pointer', fontSize: 18, color: '#ff4d4f' }}>
          <CloseCircleFilled />
        </button>
      </div>
      <Input size="small" placeholder="Alt" value={img.alt} onChange={(e) => onAlt(e.target.value)} style={{ marginTop: 4 }} />
    </div>
  );
}

/** Chọn nhiều ảnh, kéo thả sắp xếp (value: {url, alt}[]). */
export function ImageListPicker({ value = [], onChange }: { value?: ImageValue[]; onChange?: (v: ImageValue[]) => void }) {
  const [open, setOpen] = useState(false);
  const ids = value.map((v, i) => `${i}-${v.url}`);

  const onDragEnd = (e: DragEndEvent) => {
    if (!e.over || e.active.id === e.over.id) return;
    onChange?.(arrayMove(value, ids.indexOf(String(e.active.id)), ids.indexOf(String(e.over.id))));
  };

  return (
    <div>
      <DndContext collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={ids} strategy={rectSortingStrategy}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            {value.map((img, i) => (
              <Thumb key={ids[i]} id={ids[i]} img={img} onRemove={() => onChange?.(value.filter((_, j) => j !== i))} onAlt={(alt) => onChange?.(value.map((v, j) => (j === i ? { ...v, alt } : v)))} />
            ))}
            <button type="button" onClick={() => setOpen(true)} style={{ ...box, cursor: 'pointer', alignSelf: 'flex-start' }} aria-label="Thêm ảnh">
              <PlusOutlined style={{ fontSize: 22, color: '#E8742A' }} />
            </button>
          </div>
        </SortableContext>
      </DndContext>
      <MediaLibrary multiple open={open} onClose={() => setOpen(false)} onSelect={(items) => onChange?.([...value, ...items.map((m) => ({ url: m.url, alt: m.alt || '' }))])} />
    </div>
  );
}
