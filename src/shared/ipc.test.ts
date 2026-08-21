import { describe, expect, it } from 'vitest';
import type { LedgerApi } from './ipc.js';

describe('LedgerApi contract', () => {
  it('describes the initial health response', () => {
    const response: Awaited<ReturnType<LedgerApi['health']>> = { ok: true };
    expect(response.ok).toBe(true);
  });
});
