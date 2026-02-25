/**
 * Events router — REST API for CRUD operations on agenda events.
 *
 * Endpoints:
 *   GET    /api/events          - List events (with range + search filters)
 *   GET    /api/events/upcoming - Next 7 days events
 *   GET    /api/events/:id      - Get single event
 *   POST   /api/events          - Create event
 *   PUT    /api/events/:id      - Update event
 *   DELETE /api/events/:id      - Delete event
 */

const express = require('express');
const { body, query, param } = require('express-validator');
const { v4: uuidv4 } = require('uuid');
const { parseISO, addDays, startOfDay, endOfDay } = require('date-fns');
const router = express.Router();

const db = require('../db/database');
const { validate } = require('../middleware/validate');
const { expandRecurringEvent } = require('../utils/recurrence');

// ---------------------------------------------------------------------------
// Validation rules
// ---------------------------------------------------------------------------

const eventBodyRules = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 255 }),
  body('description').optional().isString().isLength({ max: 2000 }),
  body('start_time')
    .notEmpty()
    .withMessage('start_time is required')
    .isISO8601()
    .withMessage('start_time must be a valid ISO 8601 date'),
  body('end_time')
    .notEmpty()
    .withMessage('end_time is required')
    .isISO8601()
    .withMessage('end_time must be a valid ISO 8601 date')
    .custom((val, { req }) => {
      if (new Date(val) <= new Date(req.body.start_time)) {
        throw new Error('end_time must be after start_time');
      }
      return true;
    }),
  body('all_day').optional().isBoolean(),
  body('color')
    .optional()
    .matches(/^#[0-9A-Fa-f]{6}$/)
    .withMessage('color must be a hex color like #3B82F6'),
  body('label').optional().isString().isLength({ max: 100 }),
  body('recurrence')
    .optional()
    .isIn(['none', 'daily', 'weekly', 'monthly'])
    .withMessage('recurrence must be none, daily, weekly, or monthly'),
  body('recurrence_end_date')
    .optional({ nullable: true })
    .isISO8601()
    .withMessage('recurrence_end_date must be a valid ISO 8601 date'),
];

// ---------------------------------------------------------------------------
// GET /api/events
// Query params: start, end, search, label
// ---------------------------------------------------------------------------
router.get(
  '/',
  [
    query('start').optional().isISO8601(),
    query('end').optional().isISO8601(),
    query('search').optional().isString(),
    query('label').optional().isString(),
  ],
  validate,
  (req, res) => {
    try {
      const { start, end, search, label } = req.query;

      let sql = 'SELECT * FROM events WHERE 1=1';
      const params = [];

      if (search) {
        sql += ' AND (title LIKE ? OR description LIKE ?)';
        params.push(`%${search}%`, `%${search}%`);
      }

      if (label) {
        sql += ' AND label = ?';
        params.push(label);
      }

      sql += ' ORDER BY start_time ASC';

      const rows = db.prepare(sql).all(...params);

      // Expand recurring events within the requested range
      const rangeStart = start ? parseISO(start) : new Date(0);
      const rangeEnd = end ? parseISO(end) : addDays(new Date(), 365);

      const expanded = rows.flatMap((event) =>
        expandRecurringEvent(event, rangeStart, rangeEnd)
      );

      res.json({ events: expanded });
    } catch (err) {
      console.error('GET /events error:', err);
      res.status(500).json({ error: 'Failed to fetch events' });
    }
  }
);

// ---------------------------------------------------------------------------
// GET /api/events/upcoming — next 7 days
// ---------------------------------------------------------------------------
router.get('/upcoming', (req, res) => {
  try {
    const now = new Date();
    const rangeStart = startOfDay(now);
    const rangeEnd = endOfDay(addDays(now, 7));

    const rows = db.prepare('SELECT * FROM events ORDER BY start_time ASC').all();

    const expanded = rows.flatMap((event) =>
      expandRecurringEvent(event, rangeStart, rangeEnd)
    );

    // Sort and cap at 50 items
    const upcoming = expanded
      .sort((a, b) => new Date(a.start_time) - new Date(b.start_time))
      .slice(0, 50);

    res.json({ events: upcoming });
  } catch (err) {
    console.error('GET /events/upcoming error:', err);
    res.status(500).json({ error: 'Failed to fetch upcoming events' });
  }
});

// ---------------------------------------------------------------------------
// GET /api/events/:id
// ---------------------------------------------------------------------------
router.get('/:id', [param('id').notEmpty()], validate, (req, res) => {
  try {
    const event = db.prepare('SELECT * FROM events WHERE id = ?').get(req.params.id);
    if (!event) return res.status(404).json({ error: 'Event not found' });
    res.json({ event });
  } catch (err) {
    console.error('GET /events/:id error:', err);
    res.status(500).json({ error: 'Failed to fetch event' });
  }
});

// ---------------------------------------------------------------------------
// POST /api/events
// ---------------------------------------------------------------------------
router.post('/', eventBodyRules, validate, (req, res) => {
  try {
    const {
      title,
      description = '',
      start_time,
      end_time,
      all_day = false,
      color = '#3B82F6',
      label = '',
      recurrence = 'none',
      recurrence_end_date = null,
    } = req.body;

    const id = uuidv4();
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO events
        (id, title, description, start_time, end_time, all_day, color, label,
         recurrence, recurrence_end_date, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id, title, description,
      new Date(start_time).toISOString(),
      new Date(end_time).toISOString(),
      all_day ? 1 : 0,
      color, label, recurrence,
      recurrence_end_date ? new Date(recurrence_end_date).toISOString() : null,
      now, now
    );

    const event = db.prepare('SELECT * FROM events WHERE id = ?').get(id);
    res.status(201).json({ event });
  } catch (err) {
    console.error('POST /events error:', err);
    res.status(500).json({ error: 'Failed to create event' });
  }
});

// ---------------------------------------------------------------------------
// PUT /api/events/:id
// ---------------------------------------------------------------------------
router.put('/:id', [param('id').notEmpty(), ...eventBodyRules], validate, (req, res) => {
  try {
    const existing = db.prepare('SELECT * FROM events WHERE id = ?').get(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Event not found' });

    const {
      title,
      description = '',
      start_time,
      end_time,
      all_day = false,
      color = '#3B82F6',
      label = '',
      recurrence = 'none',
      recurrence_end_date = null,
    } = req.body;

    db.prepare(`
      UPDATE events SET
        title = ?, description = ?, start_time = ?, end_time = ?,
        all_day = ?, color = ?, label = ?, recurrence = ?,
        recurrence_end_date = ?, updated_at = ?
      WHERE id = ?
    `).run(
      title, description,
      new Date(start_time).toISOString(),
      new Date(end_time).toISOString(),
      all_day ? 1 : 0,
      color, label, recurrence,
      recurrence_end_date ? new Date(recurrence_end_date).toISOString() : null,
      new Date().toISOString(),
      req.params.id
    );

    const event = db.prepare('SELECT * FROM events WHERE id = ?').get(req.params.id);
    res.json({ event });
  } catch (err) {
    console.error('PUT /events/:id error:', err);
    res.status(500).json({ error: 'Failed to update event' });
  }
});

// ---------------------------------------------------------------------------
// DELETE /api/events/:id
// ---------------------------------------------------------------------------
router.delete('/:id', [param('id').notEmpty()], validate, (req, res) => {
  try {
    const result = db.prepare('DELETE FROM events WHERE id = ?').run(req.params.id);
    if (result.changes === 0) return res.status(404).json({ error: 'Event not found' });
    res.json({ message: 'Event deleted successfully' });
  } catch (err) {
    console.error('DELETE /events/:id error:', err);
    res.status(500).json({ error: 'Failed to delete event' });
  }
});

module.exports = router;
