import { describe, expect, it } from 'vitest';
import type { ExpenseRecord } from '../db/types.js';
import { exportExpensesCsv, getMonthSummary } from './export-service.js';

const record: ExpenseRecord = { id: 1, amountFen: 1250, categoryId: 1, subCategoryId: 2, spentAt: '2026-08-21T12:00:00.000Z', merchant: '便利店', note: '', categoryName: '购物', subCategoryName: '日用品', createdAt: '', updatedAt: '' };

describe('export and summary services', () => {
  it('exports RMB amounts and Chinese headers as CSV', () => {
    const csv = exportExpensesCsv([record]);
    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(csv).toContain('金额');
    expect(csv).toContain('12.50');
  });

  it('returns only the requested month in dashboard totals', () => {
    expect(getMonthSummary([record], '2026-08').totalFen).toBe(1250);
    expect(getMonthSummary([record], '2026-07').totalFen).toBe(0);
  });
});
