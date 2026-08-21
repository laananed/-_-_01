import type { ExpenseRecord } from '../db/types.js';

export interface MonthSummary { totalFen: number; count: number; byCategory: Array<{ name: string; totalFen: number }>; }

export function getMonthSummary(expenses: ExpenseRecord[], month: string): MonthSummary {
  const selected = expenses.filter((item) => item.spentAt.slice(0, 7) === month);
  const byCategory = new Map<string, number>();
  for (const item of selected) byCategory.set(item.categoryName, (byCategory.get(item.categoryName) ?? 0) + item.amountFen);
  return { totalFen: selected.reduce((sum, item) => sum + item.amountFen, 0), count: selected.length, byCategory: [...byCategory.entries()].map(([name, totalFen]) => ({ name, totalFen })).sort((a, b) => b.totalFen - a.totalFen) };
}

function csvCell(value: string | number): string {
  const text = String(value).replaceAll('"', '""');
  return /[",\n]/.test(text) ? `"${text}"` : text;
}

export function exportExpensesCsv(expenses: ExpenseRecord[]): string {
  const rows = [['日期', '一级分类', '二级分类', '金额（元）', '商家', '备注'], ...expenses.map((item) => [item.spentAt, item.categoryName, item.subCategoryName, (item.amountFen / 100).toFixed(2), item.merchant, item.note])];
  return `\uFEFF${rows.map((row) => row.map(csvCell).join(',')).join('\n')}\n`;
}
