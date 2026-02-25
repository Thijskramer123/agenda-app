/**
 * Database setup and initialization using better-sqlite3.
 * All times are stored as UTC ISO strings in TEXT columns.
 */

const Database = require('better-sqlite3');
const path = require('path');

const DB_PATH = process.env.DB_PATH || path.join(__dirname, '../../data/agenda.db');

// Ensure data directory exists
const fs = require('fs');
const dataDir = path.dirname(DB_PATH);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new Database(DB_PATH);

// Enable WAL mode for better concurrent read performance
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

/**
 * Initialize database schema.
 */
function initializeDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS events (
      id          TEXT PRIMARY KEY,
      title       TEXT NOT NULL,
      description TEXT DEFAULT '',
      start_time  TEXT NOT NULL,   -- UTC ISO 8601 string
      end_time    TEXT NOT NULL,   -- UTC ISO 8601 string
      all_day     INTEGER NOT NULL DEFAULT 0, -- 0 = false, 1 = true
      color       TEXT NOT NULL DEFAULT '#3B82F6',
      label       TEXT DEFAULT '',
      recurrence  TEXT DEFAULT 'none', -- none | daily | weekly | monthly
      recurrence_end_date TEXT DEFAULT NULL, -- UTC date string
      created_at  TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_events_start_time ON events(start_time);
    CREATE INDEX IF NOT EXISTS idx_events_label ON events(label);
  `);

  console.log('Database initialized at:', DB_PATH);
}

initializeDatabase();

module.exports = db;
