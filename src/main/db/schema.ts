import type Database from 'better-sqlite3';

export function applySchema(db: Database.Database): void {
  db.exec(`
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      parent_id INTEGER REFERENCES categories(id),
      icon TEXT NOT NULL DEFAULT 'circle',
      enabled INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS expenses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      amount_fen INTEGER NOT NULL CHECK (amount_fen > 0),
      category_id INTEGER NOT NULL REFERENCES categories(id),
      sub_category_id INTEGER NOT NULL REFERENCES categories(id),
      spent_at TEXT NOT NULL,
      merchant TEXT NOT NULL DEFAULT '',
      note TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      deleted_at TEXT
    );
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_expenses_spent_at ON expenses(spent_at);
    CREATE INDEX IF NOT EXISTS idx_expenses_deleted_at ON expenses(deleted_at);
  `);
}
