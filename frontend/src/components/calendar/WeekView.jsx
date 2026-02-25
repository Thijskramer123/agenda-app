/**
 * Weekly time-grid view.
 * Shows 7 columns (Sun–Sat) with 24 hourly rows.
 * Each cell is a drop target; clicking creates an event at that time.
 */

import { useDroppable } from '@dnd-kit/core';
import { format, isSameDay, isToday, parseISO, differenceInMinutes, setHours } from 'date-fns';
import { getWeekDays, HOURS } from '../../utils/dateUtils';
import EventPill from './EventPill';

const HOUR_HEIGHT = 56; // px per hour

function TimeSlotCell({ date, hour, onSlotClick }) {
  const slotDate = setHours(date, hour);
  const id = `${format(date, 'yyyy-MM-dd')}-${hour}`;
  const { setNodeRef, isOver } = useDroppable({ id, data: { date: slotDate } });

  return (
    <div
      ref={setNodeRef}
      className={`border-b border-r border-gray-100 transition-colors cal-cell
        ${isOver ? 'bg-blue-50' : ''}`}
      style={{ height: HOUR_HEIGHT }}
      onClick={() => onSlotClick(slotDate)}
    />
  );
}

function DayColumn({ date, events, onSlotClick, onEventClick }) {
  const todayDay = isToday(date);
  // Events that fall on this day (timed)
  const dayEvents = events.filter(
    (e) => !e.all_day && isSameDay(parseISO(e.start_time), date)
  );

  return (
    <div className="relative flex-1 min-w-0">
      {/* Hour rows */}
      {HOURS.map((hour) => (
        <TimeSlotCell
          key={hour}
          date={date}
          hour={hour}
          onSlotClick={onSlotClick}
        />
      ))}

      {/* Positioned event pills */}
      {dayEvents.map((event) => {
        const start = parseISO(event.start_time);
        const end = parseISO(event.end_time);
        const startMinutes = start.getHours() * 60 + start.getMinutes();
        const durationMins = Math.max(differenceInMinutes(end, start), 15);
        const top = (startMinutes / 60) * HOUR_HEIGHT;
        const height = Math.max((durationMins / 60) * HOUR_HEIGHT, 20);

        return (
          <div
            key={event.id}
            className="absolute left-0.5 right-0.5 overflow-hidden"
            style={{ top, height }}
          >
            <div
              className="h-full rounded px-1 py-0.5 text-white text-[11px] font-medium cursor-pointer hover:opacity-80 transition-opacity overflow-hidden"
              style={{ backgroundColor: event.color }}
              onClick={(e) => { e.stopPropagation(); onEventClick(event); }}
              title={event.title}
            >
              <div className="font-semibold truncate">{event.title}</div>
              <div className="opacity-90 truncate">{format(start, 'h:mm a')}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function WeekView({ currentDate, events, onSlotClick, onEventClick }) {
  const days = getWeekDays(currentDate);

  // All-day events
  const allDayEvents = events.filter((e) => e.all_day);

  return (
    <div className="flex-1 flex flex-col overflow-auto">
      {/* Header row */}
      <div className="flex border-b border-gray-200 sticky top-0 bg-white z-10">
        {/* Time gutter */}
        <div className="w-14 flex-shrink-0" />
        {days.map((day) => {
          const todayDay = isToday(day);
          return (
            <div key={day.toISOString()} className="flex-1 text-center py-2 border-r border-gray-100">
              <div className="text-xs text-gray-500 font-medium">{format(day, 'EEE')}</div>
              <div
                className={`text-sm font-bold mx-auto w-7 h-7 flex items-center justify-center rounded-full
                  ${todayDay ? 'bg-blue-600 text-white' : 'text-gray-800'}`}
              >
                {format(day, 'd')}
              </div>
            </div>
          );
        })}
      </div>

      {/* All-day events strip */}
      {allDayEvents.length > 0 && (
        <div className="flex border-b border-gray-200 bg-gray-50">
          <div className="w-14 flex-shrink-0 text-[10px] text-gray-400 flex items-center justify-center">
            all-day
          </div>
          {days.map((day) => {
            const dayAllDay = allDayEvents.filter((e) =>
              isSameDay(parseISO(e.start_time), day)
            );
            return (
              <div key={day.toISOString()} className="flex-1 border-r border-gray-100 p-0.5 space-y-0.5">
                {dayAllDay.map((e) => (
                  <EventPill key={e.id} event={e} onClick={onEventClick} compact />
                ))}
              </div>
            );
          })}
        </div>
      )}

      {/* Time grid */}
      <div className="flex flex-1 overflow-auto">
        {/* Time gutter */}
        <div className="w-14 flex-shrink-0 border-r border-gray-200">
          {HOURS.map((h) => (
            <div
              key={h}
              className="text-right pr-2 text-[10px] text-gray-400 font-medium"
              style={{ height: HOUR_HEIGHT, paddingTop: 2 }}
            >
              {h === 0 ? '' : format(setHours(new Date(), h), 'h a')}
            </div>
          ))}
        </div>

        {/* Day columns */}
        <div className="flex flex-1">
          {days.map((day) => (
            <DayColumn
              key={day.toISOString()}
              date={day}
              events={events}
              onSlotClick={onSlotClick}
              onEventClick={onEventClick}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
