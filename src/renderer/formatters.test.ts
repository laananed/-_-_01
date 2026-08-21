import { describe, expect, it } from 'vitest';
import { formatFenToYuan, parseYuanToFen } from './formatters';

describe('RMB formatters', () => {
  it('converts yuan to integer fen without floating-point drift', () => {
    expect(parseYuanToFen('12.50')).toBe(1250);
    expect(formatFenToYuan(1250)).toBe('¥12.50');
  });

  it('rejects invalid expense amounts', () => {
    expect(() => parseYuanToFen('0')).toThrow();
    expect(() => parseYuanToFen('-1')).toThrow();
    expect(() => parseYuanToFen('1.234')).toThrow();
  });
});
