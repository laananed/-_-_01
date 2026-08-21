import type { CategoryRecord } from '../../main/db/types.js';

interface Props { categories: CategoryRecord[]; categoryId: number | null; subCategoryId: number | null; onChange: (categoryId: number, subCategoryId: number) => void; }

export default function CategoryPicker({ categories, categoryId, subCategoryId, onChange }: Props) {
  const parents = categories.filter((item) => item.parentId === null);
  const children = categories.filter((item) => item.parentId === categoryId);
  return <div className="field-grid">
    <label>一级分类<select value={categoryId ?? ''} onChange={(event) => { const next = Number(event.target.value); const first = categories.find((item) => item.parentId === next); onChange(next, first?.id ?? 0); }}><option value="">请选择</option>{parents.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
    <label>二级分类<select value={subCategoryId ?? ''} disabled={!categoryId} onChange={(event) => onChange(categoryId!, Number(event.target.value))}><option value="">请选择</option>{children.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
  </div>;
}
