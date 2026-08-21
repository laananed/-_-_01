import fs from 'node:fs';
import path from 'node:path';
import type Database from 'better-sqlite3';

export function createBackup(db: Database.Database, targetPath: string): void {
  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  db.pragma('wal_checkpoint(TRUNCATE)');
  db.backup(targetPath);
}

export function validateBackup(sourcePath: string): void {
  if (!fs.existsSync(sourcePath)) throw new Error('备份文件不存在');
  const header = fs.readFileSync(sourcePath).subarray(0, 16).toString('utf8');
  if (header !== 'SQLite format 3\u0000') throw new Error('不是有效的 SQLite 备份文件');
}
