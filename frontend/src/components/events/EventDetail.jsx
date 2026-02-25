/**
 * Event detail view — shown when clicking an existing event.
 * Displays all fields and offers Edit / Delete actions.
 */

import { parseISO, format } from 'date-fns';

export default function EventDetail({ event, onEdit, onDelete, onClose }) {
  const start = parseISO(event.start_time);
  const end = parseISO(event.end_time);

  const recurrenceLabels = {
    none: null,
    daily: 'Repeats daily',
    weekly: 'Repeats weekly',
    monthly: 'Repeats monthly',
  };

  return (
    <div className="space-y-4">
      {/* Color bar + title */}
      <div className="flex items-start gap-3">
        <div
          className="w-3 h-3 rounded-full mt-1.5 flex-shrink-0"
          style={{ backgroundColor: event.color }}
        />
        <div>
          <h3 className="text-base font-semibold text-gray-900">{event.title}</h3>
          {event.label && (
            <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">
              {event.label}
            </span>
          )}
        </div>
      </div>

      {/* Date & time */}
      <div className="flex items-center gap-2 text-sm text-gray-700">
        <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
        <span>
          {event.all_day
            ? format(start, 'EEEE, MMMM d, yyyy') + ' · All day'
            : `${format(start, 'EEEE, MMMM d, yyyy')} · ${format(start, 'h:mm a')} – ${format(end, 'h:mm a')}`}
        </span>
      </div>

      {/* Recurrence */}
      {event.recurrence && event.recurrence !== 'none' && (
        <div className="flex items-center gap-2 text-sm text-gray-700">
          <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          <span>{recurrenceLabels[event.recurrence]}</span>
        </div>
      )}

      {/* Description */}
      {event.description && (
        <div className="flex items-start gap-2 text-sm text-gray-700">
          <svg className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M4 6h16M4 10h16M4 14h10" />
          </svg>
          <p className="whitespace-pre-wrap">{event.description}</p>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-2 pt-2 border-t border-gray-100">
        <button className="btn-secondary flex-1" onClick={onEdit}>
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
          Edit
        </button>
        <button
          className="btn-danger flex-1"
          onClick={() => {
            if (window.confirm('Delete this event?')) onDelete(event.original_id || event.id);
          }}
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
          Delete
        </button>
      </div>
    </div>
  );
}
