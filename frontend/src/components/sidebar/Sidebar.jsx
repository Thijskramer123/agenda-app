/**
 * Left sidebar — upcoming events (next 7 days) + search/filter controls.
 */

import { parseISO, format, isToday, isTomorrow } from 'date-fns';

function RelativeDay({ date }) {
  if (isToday(date)) return <span className="text-blue-600 font-semibold">Today</span>;
  if (isTomorrow(date)) return <span className="text-green-600 font-semibold">Tomorrow</span>;
  return <span className="font-medium">{format(date, 'EEE, MMM d')}</span>;
}

function UpcomingEvent({ event, onEventClick }) {
  const start = parseISO(event.start_time);
  return (
    <button
      className="w-full text-left flex items-start gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors group"
      onClick={() => onEventClick(event)}
    >
      <div
        className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0"
        style={{ backgroundColor: event.color }}
      />
      <div className="min-w-0">
        <div className="text-sm font-medium text-gray-800 truncate">{event.title}</div>
        <div className="text-xs text-gray-500">
          <RelativeDay date={start} />
          {!event.all_day && (
            <span> · {format(start, 'h:mm a')}</span>
          )}
        </div>
        {event.label && (
          <span className="text-[10px] uppercase tracking-wide text-gray-400">{event.label}</span>
        )}
      </div>
    </button>
  );
}

export default function Sidebar({
  upcomingEvents,
  searchQuery,
  onSearchChange,
  filterLabel,
  onFilterLabelChange,
  onCreateClick,
  onEventClick,
}) {
  const LABELS = ['', 'work', 'personal', 'health', 'family', 'travel', 'other'];

  return (
    <aside className="w-64 flex-shrink-0 bg-white border-r border-gray-200 flex flex-col h-full">
      {/* Logo / header */}
      <div className="px-4 py-4 border-b border-gray-100">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-7 h-7 bg-blue-600 rounded-lg flex items-center justify-center">
            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <span className="text-base font-bold text-gray-800">Agenda</span>
        </div>

        <button
          className="btn-primary w-full justify-center"
          onClick={onCreateClick}
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          New Event
        </button>
      </div>

      {/* Search */}
      <div className="px-3 py-3 border-b border-gray-100">
        <div className="relative">
          <svg className="w-4 h-4 text-gray-400 absolute left-2.5 top-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            className="input pl-8"
            placeholder="Search events…"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>

        {/* Label filter */}
        <div className="mt-2">
          <select
            className="input text-xs"
            value={filterLabel}
            onChange={(e) => onFilterLabelChange(e.target.value)}
          >
            {LABELS.map((l) => (
              <option key={l} value={l}>{l ? `Label: ${l}` : 'All labels'}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Upcoming events */}
      <div className="flex-1 overflow-y-auto px-2 py-3">
        <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider px-2 mb-2">
          Next 7 Days
        </div>
        {upcomingEvents.length === 0 ? (
          <div className="text-xs text-gray-400 px-3 py-2">No upcoming events</div>
        ) : (
          <div className="space-y-0.5">
            {upcomingEvents.map((event) => (
              <UpcomingEvent key={event.id} event={event} onEventClick={onEventClick} />
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}
