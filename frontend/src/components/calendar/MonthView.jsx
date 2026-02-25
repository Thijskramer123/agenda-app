/**
 * Monthly calendar grid.
 * Each day cell is a drop target (via @dnd-kit useDroppable).
 * Clicking a day cell opens the create-event modal pre-filled for that date.
 */

import { useDroppable } from '@dnd-kit/core';
import { format, isSameDay, isSameMonth, isToday, parseISO } from 'date-fns';
import { getMonthDays, DAY_NAMES } from '../../utils/dateUtils';
import EventPill from './EventPill';

function DroppableDay({ date, events, onDayClick, onEventClick, currentMonth }) {
  const dateStr = format(date, 'yyyy-MM-dd');
  const { setNodeRef, isOver } = useDroppable({ id: dateStr, data: { date } });

  const dayEvents = events
    .filter((e) => isSameDay(parseISO(e.start_time), date))
    .slice(0, 4); // cap visible pills

  const extra = events.filter((e) => isSameDay(parseISO(e.start_time), date)).length - 4;

  const isCurrentMonth = isSameMonth(date, currentMonth);
  const todayDay = isToday(date);

  return (
    <div
      ref={setNodeRef}
      className={`min-h-[100px] p-1 border-b border-r border-gray-100 cal-cell transition-colors
        ${isOver ? 'bg-blue-50' : ''}
        ${!isCurrentMonth ? 'bg-gray-50' : 'bg-white'}
      `}
      onClick={() => onDayClick(date)}
    >
      {/* Day number */}
      <div className="flex justify-end mb-1">
        <span
          className={`text-xs font-semibold w-6 h-6 flex items-center justify-center rounded-full
            ${todayDay ? 'bg-blue-600 text-white' : isCurrentMonth ? 'text-gray-800' : 'text-gray-400'}
          `}
        >
          {format(date, 'd')}
        </span>
      </div>
      {/* Events */}
      <div className="space-y-0.5">
        {dayEvents.map((event) => (
          <EventPill key={event.id} event={event} onClick={onEventClick} compact />
        ))}
        {extra > 0 && (
          <div className="text-[10px] text-gray-500 font-medium pl-1">+{extra} more</div>
        )}
      </div>
    </div>
  );
}

export default function MonthView({ currentDate, events, onDayClick, onEventClick }) {
  const days = getMonthDays(currentDate);

  return (
    <div className="flex-1 overflow-auto">
      {/* Day-of-week headers */}
      <div className="grid grid-cols-7 border-b border-gray-200 sticky top-0 bg-white z-10">
        {DAY_NAMES.map((d) => (
          <div
            key={d}
            className="text-center text-xs font-semibold text-gray-500 py-2 uppercase tracking-wider"
          >
            {d}
          </div>
        ))}
      </div>
      {/* Days grid */}
      <div className="grid grid-cols-7">
        {days.map((day) => (
          <DroppableDay
            key={day.toISOString()}
            date={day}
            events={events}
            onDayClick={onDayClick}
            onEventClick={onEventClick}
            currentMonth={currentDate}
          />
        ))}
      </div>
    </div>
  );
}
