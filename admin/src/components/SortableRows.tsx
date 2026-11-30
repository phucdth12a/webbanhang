import { HolderOutlined } from '@ant-design/icons';
import { closestCenter, DndContext, type DragEndEvent } from '@dnd-kit/core';
import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { ReactNode } from 'react';

function Row({ id, children }: { id: string; children: ReactNode }) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id });
  return (
    <div ref={setNodeRef} style={{ display: 'flex', gap: 8, alignItems: 'flex-start', transform: CSS.Transform.toString(transform), transition, background: '#fff' }}>
      <span {...attributes} {...listeners} style={{ cursor: 'grab', padding: '6px 4px', color: '#999' }} aria-label="Kéo để sắp xếp">
        <HolderOutlined />
      </span>
      <div style={{ flex: 1, minWidth: 0 }}>{children}</div>
    </div>
  );
}

interface Props {
  /** key của từng dòng (field.key của Form.List) theo thứ tự hiện tại */
  ids: (string | number)[];
  move: (from: number, to: number) => void;
  renderRow: (index: number) => ReactNode;
}

/** Danh sách dòng kéo thả, dùng với Form.List (truyền `move` từ operation). */
export default function SortableRows({ ids, move, renderRow }: Props) {
  const keys = ids.map(String);
  const onDragEnd = (e: DragEndEvent) => {
    if (!e.over || e.active.id === e.over.id) return;
    move(keys.indexOf(String(e.active.id)), keys.indexOf(String(e.over.id)));
  };
  return (
    <DndContext collisionDetection={closestCenter} onDragEnd={onDragEnd}>
      <SortableContext items={keys} strategy={verticalListSortingStrategy}>
        {keys.map((k, i) => (
          <Row key={k} id={k}>
            {renderRow(i)}
          </Row>
        ))}
      </SortableContext>
    </DndContext>
  );
}
