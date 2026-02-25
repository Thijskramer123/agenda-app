/**
 * Event creation / editing form.
 * Handles all-day vs. time-specific, color picker, recurrence, etc.
 */

import { useState, useEffect } from 'react';
import { parseISO, format } from 'date-fns';
import { toDateInput, toTimeInput, setTimeOnDate, toUTCISO } from '../../utils/dateUtils';

const COLOR_OPTIONS = [
  '#3B82F6', // blue
  '#10B981', // green
  '#F59E0B', // amber
  '#EF4444', // red
  '#8B5CF6', // violet
  '#EC4899', // pink
  '#06B6D4', // cyan
  '#F97316', // orange
  '#6B7280', // gray
];

const LABEL_OPTIONS = ['', 'work', 'personal', 'health', 'family', 'travel', 'other'];

export default function EventForm({ initialData, defaultDate, onSubmit, onCancel, isLoading }) {
  const now = defaultDate || new Date();

  // Derive defaults from initialData (edit) or defaultDate (create)
  const getInitialState = () => {
    if (initialData) {
      const start = parseISO(initialData.start_time);
      const end = parseISO(initialData.end_time);
      return {
        title: initialData.title || '',
        description: initialData.description || '',
        date: toDateInput(start),
        startTime: toTimeInput(start),
        endTime: toTimeInput(end),
        allDay: !!initialData.all_day,
        color: initialData.color || '#3B82F6',
        label: initialData.label || '',
        recurrence: initialData.recurrence || 'none',
        recurrenceEndDate: initialData.recurrence_end_date
          ? toDateInput(parseISO(initialData.recurrence_end_date))
          : '',
      };
    }
    return {
      title: '',
      description: '',
      date: toDateInput(now),
      startTime: toTimeInput(now),
      endTime: toTimeInput(new Date(now.getTime() + 60 * 60 * 1000)), // +1 hour
      allDay: false,
      color: '#3B82F6',
      label: '',
      recurrence: 'none',
      recurrenceEndDate: '',
    };
  };

  const [form, setForm] = useState(getInitialState);
  const [errors, setErrors] = useState({});

  const set = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  function validate() {
    const errs = {};
    if (!form.title.trim()) errs.title = 'Title is required';
    if (!form.date) errs.date = 'Date is required';
    if (!form.allDay) {
      if (!form.startTime) errs.startTime = 'Start time is required';
      if (!form.endTime) errs.endTime = 'End time is required';
      if (form.startTime && form.endTime && form.endTime <= form.startTime) {
        errs.endTime = 'End time must be after start time';
      }
    }
    return errs;
  }

  function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }

    const dateObj = new Date(form.date + 'T00:00:00'); // local midnight

    let start, end;
    if (form.allDay) {
      // All-day: use midnight to midnight UTC
      start = new Date(form.date + 'T00:00:00');
      end = new Date(form.date + 'T23:59:59');
    } else {
      start = setTimeOnDate(dateObj, form.startTime);
      end = setTimeOnDate(dateObj, form.endTime);
    }

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      start_time: start.toISOString(),
      end_time: end.toISOString(),
      all_day: form.allDay,
      color: form.color,
      label: form.label,
      recurrence: form.recurrence,
      recurrence_end_date: form.recurrenceEndDate
        ? new Date(form.recurrenceEndDate + 'T23:59:59').toISOString()
        : null,
    };

    onSubmit(payload);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Title */}
      <div>
        <label className="label">Title *</label>
        <input
          className={`input ${errors.title ? 'border-red-400' : ''}`}
          value={form.title}
          onChange={(e) => set('title', e.target.value)}
          placeholder="Event title"
          autoFocus
        />
        {errors.title && <p className="text-xs text-red-500 mt-1">{errors.title}</p>}
      </div>

      {/* Date */}
      <div>
        <label className="label">Date *</label>
        <input
          type="date"
          className={`input ${errors.date ? 'border-red-400' : ''}`}
          value={form.date}
          onChange={(e) => set('date', e.target.value)}
        />
        {errors.date && <p className="text-xs text-red-500 mt-1">{errors.date}</p>}
      </div>

      {/* All-day toggle */}
      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="allDay"
          checked={form.allDay}
          onChange={(e) => set('allDay', e.target.checked)}
          className="w-4 h-4 accent-blue-600"
        />
        <label htmlFor="allDay" className="text-sm font-medium text-gray-700 cursor-pointer">
          All-day event
        </label>
      </div>

      {/* Start / End time */}
      {!form.allDay && (
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Start Time *</label>
            <input
              type="time"
              className={`input ${errors.startTime ? 'border-red-400' : ''}`}
              value={form.startTime}
              onChange={(e) => set('startTime', e.target.value)}
            />
            {errors.startTime && <p className="text-xs text-red-500 mt-1">{errors.startTime}</p>}
          </div>
          <div>
            <label className="label">End Time *</label>
            <input
              type="time"
              className={`input ${errors.endTime ? 'border-red-400' : ''}`}
              value={form.endTime}
              onChange={(e) => set('endTime', e.target.value)}
            />
            {errors.endTime && <p className="text-xs text-red-500 mt-1">{errors.endTime}</p>}
          </div>
        </div>
      )}

      {/* Description */}
      <div>
        <label className="label">Description</label>
        <textarea
          className="input resize-none"
          rows={2}
          value={form.description}
          onChange={(e) => set('description', e.target.value)}
          placeholder="Optional description…"
        />
      </div>

      {/* Label */}
      <div>
        <label className="label">Label</label>
        <select
          className="input"
          value={form.label}
          onChange={(e) => set('label', e.target.value)}
        >
          {LABEL_OPTIONS.map((l) => (
            <option key={l} value={l}>{l || '— none —'}</option>
          ))}
        </select>
      </div>

      {/* Color */}
      <div>
        <label className="label">Color</label>
        <div className="flex gap-2 flex-wrap">
          {COLOR_OPTIONS.map((c) => (
            <button
              key={c}
              type="button"
              className="w-7 h-7 rounded-full border-2 transition-transform hover:scale-110"
              style={{
                backgroundColor: c,
                borderColor: form.color === c ? '#1e40af' : 'transparent',
              }}
              onClick={() => set('color', c)}
              aria-label={`Color ${c}`}
            />
          ))}
        </div>
      </div>

      {/* Recurrence */}
      <div>
        <label className="label">Repeat</label>
        <select
          className="input"
          value={form.recurrence}
          onChange={(e) => set('recurrence', e.target.value)}
        >
          <option value="none">Does not repeat</option>
          <option value="daily">Daily</option>
          <option value="weekly">Weekly</option>
          <option value="monthly">Monthly</option>
        </select>
      </div>

      {/* Recurrence end date */}
      {form.recurrence !== 'none' && (
        <div>
          <label className="label">Repeat Until (optional)</label>
          <input
            type="date"
            className="input"
            value={form.recurrenceEndDate}
            onChange={(e) => set('recurrenceEndDate', e.target.value)}
          />
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-2 pt-1">
        <button type="submit" className="btn-primary flex-1" disabled={isLoading}>
          {isLoading ? 'Saving…' : initialData ? 'Save Changes' : 'Create Event'}
        </button>
        <button type="button" className="btn-secondary" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
