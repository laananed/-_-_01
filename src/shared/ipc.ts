import type { CategoryRecord, ExpenseInput, ExpenseRecord } from '../main/db/types.js';

export interface LedgerApi {
  health(): Promise<{ ok: true }>;
  categories: {
    listEnabled(): Promise<CategoryRecord[]>;
    create(name: string, parentId: number | null): Promise<CategoryRecord>;
    rename(id: number, name: string): Promise<void>;
    deactivate(id: number): Promise<void>;
  };
  expenses: {
    list(): Promise<ExpenseRecord[]>;
    create(input: ExpenseInput): Promise<ExpenseRecord>;
    update(id: number, input: ExpenseInput): Promise<ExpenseRecord>;
    delete(id: number): Promise<void>;
  };
  data: {
    exportCsv(): Promise<void>;
    backup(): Promise<void>;
    restore(): Promise<void>;
  };
}

declare global {
  interface Window {
    ledgerApi: LedgerApi;
  }
}
