/**
 * API client — thin wrapper around fetch for the backend REST API.
 */

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

async function request(path, options = {}) {
  const url = `${BASE_URL}${path}`;
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const message =
      data?.error || data?.message || `Request failed with status ${res.status}`;
    const err = new Error(message);
    err.status = res.status;
    err.details = data?.details;
    throw err;
  }

  return data;
}

// ---------------------------------------------------------------------------
// Events API
// ---------------------------------------------------------------------------

export const eventsApi = {
  /**
   * List events. Params: { start, end, search, label }
   */
  list(params = {}) {
    const qs = new URLSearchParams(
      Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== ''))
    ).toString();
    return request(`/events${qs ? `?${qs}` : ''}`);
  },

  /** Get upcoming events for the next 7 days */
  upcoming() {
    return request('/events/upcoming');
  },

  /** Get a single event by id */
  get(id) {
    return request(`/events/${id}`);
  },

  /** Create an event */
  create(payload) {
    return request('/events', { method: 'POST', body: JSON.stringify(payload) });
  },

  /** Update an event */
  update(id, payload) {
    return request(`/events/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
  },

  /** Delete an event */
  delete(id) {
    return request(`/events/${id}`, { method: 'DELETE' });
  },
};
