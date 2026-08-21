import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import { applySchema } from './schema.js';
import { seedCategories } from './seed.js';

export function openDatabase(userDataPath: string): Database.Database {
  fs.mkdirSync(userDataPath, { recursive: true });
  const db = new Database(path.join(userDataPath, 'ledger.db'));
  db.pragma('foreign_keys = ON');
  applySchema(db);
  seedCategories(db);
  return db;
}
