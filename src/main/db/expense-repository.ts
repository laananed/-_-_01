import type Database from 'better-sqlite3';
import type { ExpenseInput, ExpenseRecord } from './types.js';

function map(row: Record<string, unknown>): ExpenseRecord {
  return {
    id: Number(row.id), amountFen: Number(row.amount_fen), categoryId: Number(row.category_id), subCategoryId: Number(row.sub_category_id),
    spentAt: String(row.spent_at), merchant: String(row.merchant), note: String(row.note), categoryName: String(row.category_name),
    subCategoryName: String(row.sub_category_name), createdAt: String(row.created_at), updatedAt: String(row.updated_at),
  };
}

const select = `SELECT e.*, c.name AS category_name, sc.name AS sub_category_name FROM expenses e JOIN categories c ON c.id = e.category_id JOIN categories sc ON sc.id = e.sub_category_id`;

export function createExpenseRepository(db: Database.Database) {
  return {
    create(input: ExpenseInput): ExpenseRecord {
      if (!Number.isInteger(input.amountFen) || input.amountFen <= 0) throw new Error('金额必须是正整数分');
      const now = new Date().toISOString();
      const result = db.prepare('INSERT INTO expenses (amount_fen, category_id, sub_category_id, spent_at, merchant, note, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').run(input.amountFen, input.categoryId, input.subCategoryId, input.spentAt, input.merchant.trim(), input.note.trim(), now, now);
      return map(db.prepare(`${select} WHERE e.id = ?`).get(result.lastInsertRowid) as Record<string, unknown>);
    },
    list(): ExpenseRecord[] {
      return db.prepare(`${select} WHERE e.deleted_at IS NULL ORDER BY e.spent_at DESC, e.id DESC`).all().map((row) => map(row as Record<string, unknown>));
    },
    getById(id: number): ExpenseRecord | undefined {
      const row = db.prepare(`${select} WHERE e.id = ? AND e.deleted_at IS NULL`).get(id);
      return row ? map(row as Record<string, unknown>) : undefined;
    },
    update(id: number, input: ExpenseInput): ExpenseRecord {
      if (!Number.isInteger(input.amountFen) || input.amountFen <= 0) throw new Error('金额必须是正整数分');
      db.prepare('UPDATE expenses SET amount_fen = ?, category_id = ?, sub_category_id = ?, spent_at = ?, merchant = ?, note = ?, updated_at = ? WHERE id = ? AND deleted_at IS NULL').run(input.amountFen, input.categoryId, input.subCategoryId, input.spentAt, input.merchant.trim(), input.note.trim(), new Date().toISOString(), id);
      const result = this.getById(id);
      if (!result) throw new Error('账单不存在');
      return result;
    },
    softDelete(id: number): void {
      db.prepare('UPDATE expenses SET deleted_at = ?, updated_at = ? WHERE id = ?').run(new Date().toISOString(), new Date().toISOString(), id);
    },
  };
}
