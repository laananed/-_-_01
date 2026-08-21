import type Database from 'better-sqlite3';
import type { CategoryRecord } from './types.js';

function map(row: Record<string, unknown>): CategoryRecord {
  return { id: Number(row.id), name: String(row.name), parentId: row.parent_id === null ? null : Number(row.parent_id), icon: String(row.icon), enabled: Boolean(row.enabled) };
}

export function createCategoryRepository(db: Database.Database) {
  return {
    listEnabled(): CategoryRecord[] {
      return db.prepare('SELECT id, name, parent_id, icon, enabled FROM categories WHERE enabled = 1 ORDER BY parent_id IS NOT NULL, parent_id, id').all().map((row) => map(row as Record<string, unknown>));
    },
    create(name: string, parentId: number | null, icon = 'circle'): CategoryRecord {
      const now = new Date().toISOString();
      const result = db.prepare('INSERT INTO categories (name, parent_id, icon, enabled, created_at, updated_at) VALUES (?, ?, ?, 1, ?, ?)').run(name.trim(), parentId, icon, now, now);
      return map(db.prepare('SELECT id, name, parent_id, icon, enabled FROM categories WHERE id = ?').get(result.lastInsertRowid) as Record<string, unknown>);
    },
    rename(id: number, name: string): void {
      db.prepare('UPDATE categories SET name = ?, updated_at = ? WHERE id = ? AND enabled = 1').run(name.trim(), new Date().toISOString(), id);
    },
    deactivate(id: number): void {
      db.prepare('UPDATE categories SET enabled = 0, updated_at = ? WHERE id = ?').run(new Date().toISOString(), id);
    },
  };
}
