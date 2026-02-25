/**
 * Agenda App — root component.
 *
 * Manages:
 *  - View mode (day / week / month)
 *  - Current navigation date
 *  - Event CRUD modals
 *  - Drag-and-drop rescheduling via @dnd-kit
 */

import { useState, useCallback } from 'react';
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
} from '@dnd-kit/core';
import {
  format,
  addDays,
  addWeeks,
  addMonths,
  subDays,
  subWeeks,
  subMonths,
  parseISO,
  differenceInMinutes,
  startOfWeek,
  endOfWeek,
} from 'date-fns';

import { useEvents } from './hooks/useEvents';
import { useToast } from './components/ui/Toast';

import Sidebar from './components/sidebar/Sidebar';
import MonthView from './components/calendar/MonthView';
import WeekView from './components/calendar/WeekView';
import DayView from './components/calendar/DayView';
import Modal from './components/ui/Modal';
import EventForm from './components/events/EventForm';
import EventDetail from './components/events/EventDetail';

// ---------------------------------------------------------------------------
// View modes
// ---------------------------------------------------------------------------
const VIEWS = ['Day', 'Week', 'Month'];

function getViewLabel(date, mode) {
  if (mode === 'Month') return format(date, 'MMMM yyyy');
  if (mode === 'Week') {
    const s = startOfWeek(date, { weekStartsOn: 0 });
    const e = endOfWeek(date, { weekStartsOn: 0 });
    return `${format(s, 'MMM d')} – ${format(e, 'MMM d, yyyy')}`;
  }
  return format(date, 'EEEE, MMMM d, yyyy');
}

function navigate(date, mode, dir) {
  if (mode === 'Day') return dir > 0 ? addDays(date, 1) : subDays(date, 1);
  if (mode === 'Week') return dir > 0 ? addWeeks(date, 1) : subWeeks(date, 1);
  return dir > 0 ? addMonths(date, 1) : subMonths(date, 1);
}

// ---------------------------------------------------------------------------
// App
// ---------------------------------------------------------------------------
export default function App() {
  const toast = useToast();

  // Calendar state
  const [viewMode, setViewMode] = useState('Month');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Modal state
  const [createModal, setCreateModal] = useState({ open: false, defaultDate: null });
  const [detailModal, setDetailModal] = useState({ open: false, event: null });
  const [editModal, setEditModal] = useState({ open: false, event: null });
  const [formLoading, setFormLoading] = useState(false);

  // Drag state
  const [activeEvent, setActiveEvent] = useState(null);

  // Events hook
  const {
    events,
    upcomingEvents,
    loading,
    error,
    searchQuery,
    setSearchQuery,
    filterLabel,
    setFilterLabel,
    createEvent,
    updateEvent,
    deleteEvent,
  } = useEvents(currentDate, viewMode);

  // ---------------------------------------------------------------------------
  // Navigation
  // ---------------------------------------------------------------------------
  const goToday = () => setCurrentDate(new Date());
  const goBack = () => setCurrentDate((d) => navigate(d, viewMode, -1));
  const goForward = () => setCurrentDate((d) => navigate(d, viewMode, 1));

  // ---------------------------------------------------------------------------
  // Event handlers
  // ---------------------------------------------------------------------------
  const handleDayClick = useCallback((date) => {
    setCreateModal({ open: true, defaultDate: date });
  }, []);

  const handleSlotClick = useCallback((date) => {
    setCreateModal({ open: true, defaultDate: date });
  }, []);

  const handleEventClick = useCallback((event) => {
    setDetailModal({ open: true, event });
  }, []);

  const handleCreate = async (payload) => {
    setFormLoading(true);
    try {
      await createEvent(payload);
      setCreateModal({ open: false, defaultDate: null });
      toast('Event created!', 'success');
    } catch (err) {
      toast(err.message || 'Failed to create event', 'error');
    } finally {
      setFormLoading(false);
    }
  };

  const handleUpdate = async (payload) => {
    setFormLoading(true);
    try {
      await updateEvent(editModal.event.original_id || editModal.event.id, payload);
      setEditModal({ open: false, event: null });
      toast('Event updated!', 'success');
    } catch (err) {
      toast(err.message || 'Failed to update event', 'error');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteEvent(id);
      setDetailModal({ open: false, event: null });
      toast('Event deleted', 'info');
    } catch (err) {
      toast(err.message || 'Failed to delete event', 'error');
    }
  };

  // ---------------------------------------------------------------------------
  // Drag-and-drop
  // ---------------------------------------------------------------------------
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
  );

  const handleDragStart = useCallback(({ active }) => {
    const event = events.find((e) => e.id === active.id);
    setActiveEvent(event || null);
  }, [events]);

  const handleDragEnd = useCallback(async ({ active, over }) => {
    setActiveEvent(null);
    if (!over || !over.data?.current?.date) return;

    const event = events.find((e) => e.id === active.id);
    if (!event) return;

    const newDate = over.data.current.date;
    const oldStart = parseISO(event.start_time);
    const oldEnd = parseISO(event.end_time);
    const duration = differenceInMinutes(oldEnd, oldStart);

    // Preserve time-of-day, only change the date
    const newStart = new Date(newDate);
    newStart.setHours(oldStart.getHours(), oldStart.getMinutes(), 0, 0);
    const newEnd = new Date(newStart.getTime() + duration * 60 * 1000);

    try {
      await updateEvent(event.original_id || event.id, {
        title: event.title,
        description: event.description,
        start_time: newStart.toISOString(),
        end_time: newEnd.toISOString(),
        all_day: !!event.all_day,
        color: event.color,
        label: event.label || '',
        recurrence: event.recurrence || 'none',
        recurrence_end_date: event.recurrence_end_date || null,
      });
      toast('Event rescheduled', 'success');
    } catch (err) {
      toast('Failed to reschedule event', 'error');
    }
  }, [events, updateEvent, toast]);

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------
  return (
    <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <div className="flex h-screen overflow-hidden bg-gray-50">
        {/* Sidebar */}
        {sidebarOpen && (
          <Sidebar
            upcomingEvents={upcomingEvents}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            filterLabel={filterLabel}
            onFilterLabelChange={setFilterLabel}
            onCreateClick={() => setCreateModal({ open: true, defaultDate: new Date() })}
            onEventClick={handleEventClick}
          />
        )}

        {/* Main content */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {/* Top toolbar */}
          <header className="flex items-center gap-2 px-4 py-3 border-b border-gray-200 bg-white z-10 flex-shrink-0">
            {/* Sidebar toggle */}
            <button
              onClick={() => setSidebarOpen((v) => !v)}
              className="btn-secondary p-2"
              aria-label="Toggle sidebar"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>

            {/* Today button */}
            <button className="btn-secondary" onClick={goToday}>Today</button>

            {/* Prev / Next */}
            <div className="flex">
              <button
                className="btn-secondary rounded-r-none border-r-0"
                onClick={goBack}
                aria-label="Previous"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <button
                className="btn-secondary rounded-l-none"
                onClick={goForward}
                aria-label="Next"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>

            {/* Current date label */}
            <h1 className="text-sm font-semibold text-gray-800 flex-1 truncate">
              {getViewLabel(currentDate, viewMode)}
            </h1>

            {/* View mode switcher */}
            <div className="flex border border-gray-300 rounded-lg overflow-hidden flex-shrink-0">
              {VIEWS.map((v) => (
                <button
                  key={v}
                  onClick={() => setViewMode(v)}
                  className={`px-3 py-1.5 text-xs font-medium transition-colors
                    ${viewMode === v
                      ? 'bg-blue-600 text-white'
                      : 'bg-white text-gray-600 hover:bg-gray-50'
                    }`}
                >
                  {v}
                </button>
              ))}
            </div>

            {/* Loading indicator */}
            {loading && (
              <div className="w-4 h-4 rounded-full border-2 border-blue-500 border-t-transparent animate-spin flex-shrink-0" />
            )}
          </header>

          {/* Error banner */}
          {error && (
            <div className="px-4 py-2 bg-red-50 border-b border-red-200 text-sm text-red-700 flex-shrink-0">
              Error loading events: {error}
            </div>
          )}

          {/* Calendar view */}
          <div className="flex-1 overflow-hidden flex flex-col min-h-0">
            {viewMode === 'Month' && (
              <MonthView
                currentDate={currentDate}
                events={events}
                onDayClick={handleDayClick}
                onEventClick={handleEventClick}
              />
            )}
            {viewMode === 'Week' && (
              <WeekView
                currentDate={currentDate}
                events={events}
                onSlotClick={handleSlotClick}
                onEventClick={handleEventClick}
              />
            )}
            {viewMode === 'Day' && (
              <DayView
                currentDate={currentDate}
                events={events}
                onSlotClick={handleSlotClick}
                onEventClick={handleEventClick}
              />
            )}
          </div>
        </div>
      </div>

      {/* Drag overlay — ghost element while dragging */}
      <DragOverlay>
        {activeEvent && (
          <div
            className="event-pill text-white shadow-xl opacity-90 text-xs px-2 py-1 rounded"
            style={{ backgroundColor: activeEvent.color, minWidth: 120 }}
          >
            {activeEvent.title}
          </div>
        )}
      </DragOverlay>

      {/* Create event modal */}
      <Modal
        isOpen={createModal.open}
        onClose={() => setCreateModal({ open: false, defaultDate: null })}
        title="New Event"
        size="md"
      >
        <EventForm
          defaultDate={createModal.defaultDate}
          onSubmit={handleCreate}
          onCancel={() => setCreateModal({ open: false, defaultDate: null })}
          isLoading={formLoading}
        />
      </Modal>

      {/* Event detail modal */}
      <Modal
        isOpen={detailModal.open}
        onClose={() => setDetailModal({ open: false, event: null })}
        title="Event Details"
        size="md"
      >
        {detailModal.event && (
          <EventDetail
            event={detailModal.event}
            onEdit={() => {
              setEditModal({ open: true, event: detailModal.event });
              setDetailModal({ open: false, event: null });
            }}
            onDelete={handleDelete}
            onClose={() => setDetailModal({ open: false, event: null })}
          />
        )}
      </Modal>

      {/* Edit event modal */}
      <Modal
        isOpen={editModal.open}
        onClose={() => setEditModal({ open: false, event: null })}
        title="Edit Event"
        size="md"
      >
        {editModal.event && (
          <EventForm
            initialData={editModal.event}
            onSubmit={handleUpdate}
            onCancel={() => setEditModal({ open: false, event: null })}
            isLoading={formLoading}
          />
        )}
      </Modal>
    </DndContext>
  );
}
