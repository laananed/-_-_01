import type Database from 'better-sqlite3';

const groups: Array<[string, string[]]> = [
  ['餐饮', ['早餐', '午餐', '晚餐', '下午茶', '外卖', '零食', '饮料', '聚餐']],
  ['交通', ['公交', '地铁', '打车', '网约车', '火车', '飞机', '加油', '停车', '车辆维护']],
  ['购物', ['服装', '鞋包', '日用品', '食品', '数码产品', '家居用品', '美妆护肤', '书籍', '礼物']],
  ['居住', ['房租', '水费', '电费', '燃气费', '物业费', '网络费', '手机费', '家庭维修']],
  ['娱乐', ['电影', '游戏', '音乐', '旅游', '运动', '休闲活动', '会员订阅']],
  ['医疗健康', ['挂号', '看病', '买药', '检查', '保险', '健身', '保健品']],
  ['学习教育', ['学费', '培训', '课程', '学习资料', '文具', '考试', '技能工具']],
  ['人情往来', ['红包', '礼金', '请客', '送礼', '家庭支出', '宠物']],
  ['金融服务', ['信用卡还款', '贷款还款', '手续费', '利息', '投资支出', '汇款']],
  ['其他', ['临时支出', '罚款', '损失', '其他']],
];

export function seedCategories(db: Database.Database): void {
  const exists = db.prepare('SELECT 1 FROM categories LIMIT 1').get();
  if (exists) return;
  const now = new Date().toISOString();
  const insert = db.prepare('INSERT INTO categories (name, parent_id, icon, enabled, created_at, updated_at) VALUES (?, ?, ?, 1, ?, ?)');
  db.transaction(() => {
    for (const [parentName, children] of groups) {
      const parent = insert.run(parentName, null, 'folder', now, now);
      for (const childName of children) insert.run(childName, parent.lastInsertRowid, 'circle', now, now);
    }
  })();
}
