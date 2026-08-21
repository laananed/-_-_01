export interface CategoryRecord {
  id: number;
  name: string;
  parentId: number | null;
  icon: string;
  enabled: boolean;
}

export interface ExpenseInput {
  amountFen: number;
  categoryId: number;
  subCategoryId: number;
  spentAt: string;
  merchant: string;
  note: string;
}

export interface ExpenseRecord extends ExpenseInput {
  id: number;
  categoryName: string;
  subCategoryName: string;
  createdAt: string;
  updatedAt: string;
}
