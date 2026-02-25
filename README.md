# Agenda App

A full-stack calendar/agenda application built with React, Node.js, Express, and SQLite.

## Features

- **Calendar views**: Day, Week, and Month layouts
- **Event management**: Create, edit, delete events with title, date, time, description, and color label
- **All-day events**: Mark events as all-day or time-specific
- **Recurring events**: Daily, weekly, or monthly recurrence with optional end date
- **Drag-and-drop**: Reschedule events by dragging them to a new date/time slot
- **Search & filter**: Search by keyword or filter by label
- **Upcoming sidebar**: Displays events for the next 7 days
- **Responsive**: Works on mobile and desktop

## Tech Stack

| Layer     | Technology                          |
|-----------|-------------------------------------|
| Frontend  | React, Vite, Tailwind CSS, date-fns |
| DnD       | @dnd-kit/core                       |
| Backend   | Node.js, Express                    |
| Database  | SQLite (better-sqlite3)             |
| Validation| express-validator (backend)         |

## Getting Started

### Prerequisites

- Node.js v18+

### Backend

```bash
cd backend
npm install
npm start
# API runs at http://localhost:3001
```

### Frontend

```bash
cd frontend
npm install
npm run dev
# App runs at http://localhost:5173
```

The Vite dev server proxies `/api` requests to the backend, so no CORS issues during development.

## API Reference

| Method | Endpoint               | Description                     |
|--------|------------------------|---------------------------------|
| GET    | /api/events            | List events (supports ?start, ?end, ?search, ?label) |
| GET    | /api/events/upcoming   | Next 7 days events              |
| GET    | /api/events/:id        | Get single event                |
| POST   | /api/events            | Create event                    |
| PUT    | /api/events/:id        | Update event                    |
| DELETE | /api/events/:id        | Delete event                    |
| GET    | /api/health            | Health check                    |

## Event Schema

```json
{
  "id": "uuid",
  "title": "Team Standup",
  "description": "Daily sync",
  "start_time": "2025-01-15T09:00:00.000Z",
  "end_time": "2025-01-15T09:30:00.000Z",
  "all_day": false,
  "color": "#3B82F6",
  "label": "work",
  "recurrence": "daily",
  "recurrence_end_date": null
}
```

## Architecture Notes

- All times are stored as UTC ISO 8601 strings in SQLite
- The frontend displays times in the user's local timezone via the browser's `Date` API
- Recurring events are expanded on-the-fly by the backend for any requested date range
- Drag-and-drop preserves the event's original time-of-day when moved to a new date
