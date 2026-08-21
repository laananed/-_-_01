import { useState } from 'react';
import type { CategoryRecord } from '../../main/db/types.js';

export default function CategoryManager({ categories, onChanged }: { categories: CategoryRecord[]; onChanged: () => void }) {
  const [name, setName] = useState(''); const [parentId, setParentId] = useState<number | null>(null);
  async function add() { if (!name.trim()) return; await window.ledgerApi.categories.create(name, parentId); setName(''); onChanged(); }
  return <section className="panel"><div className="panel-header"><div><p className="eyebrow">CATEGORIES</p><h2>分类管理</h2></div></div><div className="category-add"><input placeholder="新分类名称" value={name} onChange={(event) => setName(event.target.value)} /><select value={parentId ?? ''} onChange={(event) => setParentId(event.target.value ? Number(event.target.value) : null)}><option value="">新增一级分类</option>{categories.filter((item) => item.parentId === null).map((item) => <option key={item.id} value={item.id}>新增到：{item.name}</option>)}</select><button className="primary" onClick={add}>新增</button></div><div className="category-list">{categories.filter((item) => item.parentId === null).map((parent) => <div className="category-group" key={parent.id}><strong>{parent.name}</strong><div>{categories.filter((item) => item.parentId === parent.id).map((child) => <span className="tag" key={child.id}>{child.name}</span>)}</div></div>)}</div></section>;
}
