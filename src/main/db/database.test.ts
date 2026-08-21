import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { openDatabase } from './database.js';
import { createCategoryRepository } from './category-repository.js';
import { createExpenseRepository } from './expense-repository.js';

const cleanup: string[] = [];

afterEach(() => {
  for (const directory of cleanup.splice(0)) rmSync(directory, { recursive: true, force: true });
});

function makeDatabase() {
  const directory = mkdtempSync(path.join(tmpdir(), 'black-horse-ledger-'));
  cleanup.push(directory);
  return openDatabase(directory);
}

describe('local ledger database', () => {
  it('creates the schema and seeds two-level categories', () => {
    const db = makeDatabase();
    expect((db.prepare('SELECT COUNT(*) AS count FROM categories').get() as { count: number }).count).toBe(81);
    expect((db.prepare('SELECT COUNT(*) AS count FROM categories WHERE parent_id IS NULL').get() as { count: number }).count).toBe(10);
    db.close();
  });

  it('stores 12.50 yuan as 1250 fen and can retrieve it', () => {
    const db = makeDatabase();
    const categories = createCategoryRepository(db).listEnabled();
    const parent = categories.find((item) => item.parentId === null)!;
    const child = categories.find((item) => item.parentId === parent.id)!;
    const record = createExpenseRepository(db).create({ amountFen: 1250, categoryId: parent.id, subCategoryId: child.id, spentAt: '2026-08-21T12:00:00.000Z', merchant: '', note: '' });
    expect(record.amountFen).toBe(1250);
    db.close();
  });

  it('deactivation preserves historical category references', () => {
    const db = makeDatabase();
    const categoryRepository = createCategoryRepository(db);
    const categories = categoryRepository.listEnabled();
    const parent = categories.find((item) => item.parentId === null)!;
    const child = categories.find((item) => item.parentId === parent.id)!;
    const expenseRepository = createExpenseRepository(db);
    const record = expenseRepository.create({ amountFen: 100, categoryId: parent.id, subCategoryId: child.id, spentAt: '2026-08-21T12:00:00.000Z', merchant: '', note: '' });
    categoryRepository.deactivate(child.id);
    expect(expenseRepository.getById(record.id)?.subCategoryId).toBe(child.id);
    db.close();
  });
});
