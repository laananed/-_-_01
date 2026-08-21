import { useEffect, useState } from 'react';
import type { CategoryRecord, ExpenseInput, ExpenseRecord } from '../../main/db/types.js';
import CategoryPicker from './CategoryPicker';
import { parseYuanToFen } from '../formatters';

interface Props { categories: CategoryRecord[]; editing: ExpenseRecord | null; onSaved: () => void; onCancel: () => void; }

export default function ExpenseForm({ categories, editing, onSaved, onCancel }: Props) {
  const [amount, setAmount] = useState(editing ? (editing.amountFen / 100).toFixed(2) : '');
  const [categoryId, setCategoryId] = useState<number | null>(editing?.categoryId ?? null);
  const [subCategoryId, setSubCategoryId] = useState<number | null>(editing?.subCategoryId ?? null);
  const [spentAt, setSpentAt] = useState(editing?.spentAt.slice(0, 16) ?? new Date().toISOString().slice(0, 16));
  const [merchant, setMerchant] = useState(editing?.merchant ?? '');
  const [note, setNote] = useState(editing?.note ?? '');
  const [error, setError] = useState('');
  useEffect(() => { setAmount(editing ? (editing.amountFen / 100).toFixed(2) : ''); setCategoryId(editing?.categoryId ?? null); setSubCategoryId(editing?.subCategoryId ?? null); setSpentAt(editing?.spentAt.slice(0, 16) ?? new Date().toISOString().slice(0, 16)); setMerchant(editing?.merchant ?? ''); setNote(editing?.note ?? ''); }, [editing]);
  async function submit(event: React.FormEvent) { event.preventDefault(); try { const input: ExpenseInput = { amountFen: parseYuanToFen(amount), categoryId: categoryId!, subCategoryId: subCategoryId!, spentAt: new Date(spentAt).toISOString(), merchant, note }; if (!categoryId || !subCategoryId) throw new Error('请选择完整的两级分类'); if (editing) await window.ledgerApi.expenses.update(editing.id, input); else await window.ledgerApi.expenses.create(input); onSaved(); } catch (cause) { setError(cause instanceof Error ? cause.message : '保存失败'); } }
  return <form className="panel expense-form" onSubmit={submit}><div className="panel-header"><div><p className="eyebrow">NEW EXPENSE</p><h2>{editing ? '编辑支出' : '记一笔'}</h2></div>{editing && <button type="button" className="ghost" onClick={onCancel}>取消</button>}</div>{error && <div className="error">{error}</div>}<label className="amount-field">金额（人民币）<input autoFocus inputMode="decimal" placeholder="0.00" value={amount} onChange={(event) => setAmount(event.target.value)} /><span>元</span></label><CategoryPicker categories={categories} categoryId={categoryId} subCategoryId={subCategoryId} onChange={(parent, child) => { setCategoryId(parent); setSubCategoryId(child); }} /><div className="field-grid"><label>日期时间<input type="datetime-local" value={spentAt} onChange={(event) => setSpentAt(event.target.value)} /></label><label>商家（可选）<input value={merchant} onChange={(event) => setMerchant(event.target.value)} placeholder="例如：便利店" /></label></div><label>备注（可选）<textarea value={note} onChange={(event) => setNote(event.target.value)} placeholder="想记录点什么？" /></label><button className="primary" type="submit">保存支出</button></form>;
}
