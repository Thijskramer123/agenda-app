/**
 * Daily time-grid view.
 * Shows a single day with 24 hourly slots.
 * Events are positioned absolutely by their start/duration.
 */

import { useDroppable } from '@dnd-kit/core';
import { format, parseISO, differenceInMinutes, setHours, isToday } from 'date-fns';
import { HOURS } from '../../utils/dateUtils';

const HOUR_HEIGHT = 64;

function TimeSlot({ date, hour, onSlotClick }) {
  const slotDate = setHours(date, hour);
  const id = `day-${format(date, 'yyyy-MM-dd')}-${hour}`;
  const { setNodeRef, isOver } = useDroppable({ id, data: { date: slotDate } });

  return (
    <div
      ref={setNodeRef}
      className={`border-b border-gray-100 cal-cell transition-colors ${isOver ? 'bg-blue-50' : ''}`}
      style={{ height: HOUR_HEIGHT }}
      onClick={() => onSlotClick(slotDate)}
    />
  );
}

export default function DayView({ currentDate, events, onSlotClick, onEventClick }) {
  const dayEvents = events.filter((e) => {
    const start = parseISO(e.start_time);
    return (
      start.getFullYear() === currentDate.getFullYear() &&
      start.getMonth() === currentDate.getMonth() &&
      start.getDate() === currentDate.getDate()
    );
  });

  const timedEvents = dayEvents.filter((e) => !e.all_day);
  const allDayEvts = dayEvents.filter((e) => e.all_day);
  const today = isToday(currentDate);

  // Simple overlap detection — group events into columns
  const columns = [];
  for (const event of timedEvents) {
    const start = parseISO(event.start_time);
    const end = parseISO(event.end_time);
    let placed = false;
    for (const col of columns) {
      const last = col[col.length - 1];
      if (parseISO(last.end_time) <= start) {
        col.push(event);
        placed = true;
        break;
      }
    }
    if (!placed) columns.push([event]);
  }

  return (
    <div className="flex-1 flex flex-col overflow-auto">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-200 bg-white sticky top-0 z-10">
        <div
          className={`text-2xl font-bold w-10 h-10 flex items-center justify-center rounded-full
            ${today ? 'bg-blue-600 text-white' : 'text-gray-800'}`}
        >
          {format(currentDate, 'd')}
        </div>
        <div>
          <div className="text-sm font-semibold text-gray-800">{format(currentDate, 'EEEE')}</div>
          <div className="text-xs text-gray-500">{format(currentDate, 'MMMM yyyy')}</div>
        </div>
      </div>

      {/* All-day events */}
      {allDayEvts.length > 0 && (
        <div className="flex items-center gap-2 px-4 py-2 bg-gray-50 border-b border-gray-200">
          <span className="text-xs text-gray-500 font-medium w-14">All day</span>
          <div className="flex gap-1 flex-wrap">
            {allDayEvts.map((e) => (
              <div
                key={e.id}
                className="text-xs px-2 py-0.5 rounded-full text-white font-medium cursor-pointer hover:opacity-80"
                style={{ backgroundColor: e.color }}
                onClick={() => onEventClick(e)}
              >
                {e.title}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Time grid */}
      <div className="flex flex-1">
        {/* Time gutter */}
        <div className="w-16 flex-shrink-0 border-r border-gray-200">
          {HOURS.map((h) => (
            <div
              key={h}
              className="text-right pr-2 text-xs text-gray-400 font-medium"
              style={{ height: HOUR_HEIGHT, paddingTop: 2 }}
            >
              {h === 0 ? '' : format(setHours(new Date(), h), 'h a')}
            </div>
          ))}
        </div>

        {/* Slots + events */}
        <div className="relative flex-1">
          {HOURS.map((h) => (
            <TimeSlot key={h} date={currentDate} hour={h} onSlotClick={onSlotClick} />
          ))}

          {/* Positioned events */}
          {columns.map((col, colIdx) =>
            col.map((event) => {
              const start = parseISO(event.start_time);
              const end = parseISO(event.end_time);
              const startMins = start.getHours() * 60 + start.getMinutes();
              const durMins = Math.max(differenceInMinutes(end, start), 15);
              const top = (startMins / 60) * HOUR_HEIGHT;
              const height = Math.max((durMins / 60) * HOUR_HEIGHT, 24);
              const colCount = columns.length;
              const left = `calc(${(colIdx / colCount) * 100}% + 2px)`;
              const width = `calc(${(1 / colCount) * 100}% - 4px)`;

              return (
                <div
                  key={event.id}
                  className="absolute overflow-hidden rounded-lg px-2 py-1 cursor-pointer hover:opacity-80 transition-opacity"
                  style={{ top, height, left, width, backgroundColor: event.color }}
                  onClick={() => onEventClick(event)}
                >
                  <div className="text-white text-xs font-semibold truncate">{event.title}</div>
                  <div className="text-white/80 text-[10px] truncate">
                    {format(start, 'h:mm a')} – {format(end, 'h:mm a')}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
