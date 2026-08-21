export function parseYuanToFen(input: string): number {
  const value = input.trim();
  if (!/^\d+(\.\d{1,2})?$/.test(value)) throw new Error('请输入最多两位小数的正数金额');
  const [yuan, fraction = ''] = value.split('.');
  const fen = Number(yuan) * 100 + Number(fraction.padEnd(2, '0'));
  if (!Number.isSafeInteger(fen) || fen <= 0) throw new Error('金额必须大于 0');
  return fen;
}

export function formatFenToYuan(amountFen: number): string {
  return `¥${(amountFen / 100).toFixed(2)}`;
}

export function formatDate(value: string): string {
  return new Intl.DateTimeFormat('zh-CN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(value));
}
