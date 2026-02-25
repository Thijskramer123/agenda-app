/**
 * A small colored pill representing an event in the calendar grids.
 * Can be used as a draggable element via @dnd-kit.
 */

import { useDraggable } from '@dnd-kit/core';
import { parseISO, format } from 'date-fns';

export default function EventPill({ event, onClick, compact = false }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: event.id,
    data: { event },
  });

  const style = transform
    ? { transform: `translate(${transform.x}px, ${transform.y}px)`, zIndex: 50 }
    : undefined;

  const start = parseISO(event.start_time);
  const label = event.all_day
    ? event.title
    : `${format(start, 'h:mm a')} ${event.title}`;

  return (
    <div
      ref={setNodeRef}
      style={{ backgroundColor: event.color, ...style }}
      className={`event-pill text-white ${isDragging ? 'opacity-60 shadow-lg' : ''} ${compact ? 'text-[10px]' : ''}`}
      onClick={(e) => { e.stopPropagation(); onClick(event); }}
      {...listeners}
      {...attributes}
      title={event.title}
    >
      {label}
    </div>
  );
}
