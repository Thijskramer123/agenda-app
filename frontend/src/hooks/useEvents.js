/**
 * Custom hook — manages events state, fetching, and CRUD operations.
 */

import { useState, useCallback, useEffect, useRef } from 'react';
import { eventsApi } from '../utils/api';
import { startOfMonth, endOfMonth, addMonths, subMonths, format } from '../utils/dateUtils';

export function useEvents(viewDate, viewMode) {
  const [events, setEvents] = useState([]);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterLabel, setFilterLabel] = useState('');

  // Fetch events in the current view window
  const fetchEvents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // Expand fetch range: 2 months around current view to cover all calendar views
      const start = subMonths(startOfMonth(viewDate), 1).toISOString();
      const end = addMonths(endOfMonth(viewDate), 1).toISOString();

      const params = { start, end };
      if (searchQuery) params.search = searchQuery;
      if (filterLabel) params.label = filterLabel;

      const data = await eventsApi.list(params);
      setEvents(data.events || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [viewDate, searchQuery, filterLabel]);

  // Fetch upcoming sidebar events
  const fetchUpcoming = useCallback(async () => {
    try {
      const data = await eventsApi.upcoming();
      setUpcomingEvents(data.events || []);
    } catch {
      // Non-critical; don't surface error
    }
  }, []);

  useEffect(() => {
    fetchEvents();
    fetchUpcoming();
  }, [fetchEvents, fetchUpcoming]);

  // ---------------------------------------------------------------------------
  // CRUD
  // ---------------------------------------------------------------------------

  const createEvent = useCallback(async (payload) => {
    const data = await eventsApi.create(payload);
    await fetchEvents();
    await fetchUpcoming();
    return data.event;
  }, [fetchEvents, fetchUpcoming]);

  const updateEvent = useCallback(async (id, payload) => {
    const data = await eventsApi.update(id, payload);
    await fetchEvents();
    await fetchUpcoming();
    return data.event;
  }, [fetchEvents, fetchUpcoming]);

  const deleteEvent = useCallback(async (id) => {
    await eventsApi.delete(id);
    await fetchEvents();
    await fetchUpcoming();
  }, [fetchEvents, fetchUpcoming]);

  return {
    events,
    upcomingEvents,
    loading,
    error,
    searchQuery,
    setSearchQuery,
    filterLabel,
    setFilterLabel,
    fetchEvents,
    createEvent,
    updateEvent,
    deleteEvent,
  };
}
