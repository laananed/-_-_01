# 黑马记账 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a runnable offline desktop ledger for Windows and macOS that records RMB expenses with two-level categories, searchable history, statistics, CSV export, backup, and restore.

**Architecture:** Electron owns the desktop window and secure IPC boundary. React renders the UI in the renderer process. The main process owns SQLite access through a small repository layer, with integer fen amounts and soft-deletable categories. Renderer code calls typed IPC methods rather than accessing the database directly.

**Tech Stack:** Electron, React, TypeScript, Vite, SQLite via `better-sqlite3`, Vitest, Electron Builder, Recharts.

## Global Constraints

- Product is a personal offline desktop app; no login, cloud sync, remote server, or payment integration.
- Platform targets are Windows and macOS.
- Currency is RMB; amounts are persisted as integer fen, never floating-point yuan.
- Expenses require both an enabled first-level and second-level category.
- Used categories are deactivated rather than physically deleted.
- Destructive actions require confirmation; failed restore must not overwrite the current database.
- Technical decisions outside the confirmed Electron + React + TypeScript + SQLite scope require a plain-Chinese explanation, alternatives, trade-offs, and user confirmation before execution.
- Do not stage `.omx/` or unrelated files.

---

### Task 1: Scaffold the Electron React application

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `tsconfig.node.json`
- Create: `vite.config.ts`
- Create: `index.html`
- Create: `src/main/main.ts`
- Create: `src/main/preload.ts`
- Create: `src/renderer/main.tsx`
- Create: `src/renderer/App.tsx`
- Create: `src/renderer/styles.css`
- Create: `src/shared/ipc.ts`
- Test: `src/shared/ipc.test.ts`

**Interfaces:**
- `src/main/main.ts` creates a `BrowserWindow`, loads the Vite dev URL in development, loads the packaged `index.html` in production, and enables the preload script.
- `src/main/preload.ts` exposes `window.ledgerApi` through `contextBridge`.
- `src/shared/ipc.ts` exports `LedgerApi` with `health(): Promise<{ ok: true }>` as the initial IPC contract.

- [ ] **Step 1: Write the failing IPC contract test**

```ts
import { describe, expect, it } from 'vitest';
import type { LedgerApi } from './ipc';

describe('LedgerApi contract', () => {
  it('describes the initial health response', () => {
    const response: Awaited<ReturnType<LedgerApi['health']>> = { ok: true };
    expect(response.ok).toBe(true);
  });
});
```

- [ ] **Step 2: Run the focused test and verify the scaffold is not yet configured**

Run: `npm test -- src/shared/ipc.test.ts`
Expected: FAIL because the project scripts and Vitest configuration do not exist yet.

- [ ] **Step 3: Add the minimal project configuration and IPC contract**

`package.json` must define `dev`, `build`, `test`, `lint`, and `dist` scripts, with Electron, React, Vite, TypeScript, Vitest, Electron Builder, and the renderer dependencies. `src/shared/ipc.ts` must export the `LedgerApi` interface. `preload.ts` must expose a typed `health` method. `main.ts` must register the matching IPC handler and create the window.

- [ ] **Step 4: Run the focused test and a production TypeScript build**

Run: `npm test -- src/shared/ipc.test.ts`
Expected: PASS.

Run: `npm run build`
Expected: Vite and TypeScript produce the renderer and Electron main bundles without errors.

- [ ] **Step 5: Commit the isolated scaffold**

```powershell
git add -- package.json tsconfig.json tsconfig.node.json vite.config.ts index.html src
git commit -m "chore: scaffold black horse ledger desktop app"
```

---

### Task 2: Implement the SQLite schema, repositories, and seed data

**Files:**
- Create: `src/main/db/database.ts`
- Create: `src/main/db/schema.ts`
- Create: `src/main/db/seed.ts`
- Create: `src/main/db/types.ts`
- Create: `src/main/db/expense-repository.ts`
- Create: `src/main/db/category-repository.ts`
- Create: `src/main/db/database.test.ts`
- Modify: `src/main/main.ts`
- Modify: `src/main/preload.ts`
- Modify: `src/shared/ipc.ts`

**Interfaces:**
- `openDatabase(userDataPath: string): Database` creates the database directory, opens `ledger.db`, enables foreign keys, applies schema, and seeds defaults once.
- `ExpenseInput` contains `amountFen`, `categoryId`, `subCategoryId`, `spentAt`, `merchant`, and `note`.
- `ExpenseRecord` contains the persisted expense fields plus category names.
- Repository methods are `create`, `list`, `getById`, `update`, `softDelete`, and `summaryByCategory`.
- Category methods are `listEnabled`, `create`, `rename`, and `deactivate`.
- IPC methods expose these repository operations without exposing the raw database handle.

- [ ] **Step 1: Write failing database tests**

```ts
it('creates the schema and seeds two-level categories', () => {
  const db = openDatabase(tempUserDataPath);
  expect(db.prepare('SELECT COUNT(*) AS count FROM categories').get()).toEqual({ count: 81 });
  expect(db.prepare("SELECT COUNT(*) AS count FROM categories WHERE parent_id IS NULL").get()).toEqual({ count: 10 });
});

it('stores 12.50 yuan as 1250 fen and can retrieve it', () => {
  const record = expenseRepository.create({ amountFen: 1250, categoryId, subCategoryId, spentAt: '2026-08-21T12:00:00.000Z', merchant: '', note: '' });
  expect(record.amountFen).toBe(1250);
});

it('deactivation preserves historical category references', () => {
  const record = expenseRepository.create(input);
  categoryRepository.deactivate(input.subCategoryId);
  expect(expenseRepository.getById(record.id)?.subCategoryId).toBe(input.subCategoryId);
});
```

- [ ] **Step 2: Run database tests and verify they fail before implementation**

Run: `npm test -- src/main/db/database.test.ts`
Expected: FAIL because database modules and tables do not exist.

- [ ] **Step 3: Implement schema, seed, repositories, and amount validation**

Create `categories`, `expenses`, and `settings` tables. Enforce positive integer `amount_fen`, required category references, ISO timestamps, and `deleted_at` soft deletion. Seed the exact categories recorded in `claude.md`.

- [ ] **Step 4: Connect repositories to the main process and preload API**

Open the database under Electron’s `app.getPath('userData')`, register IPC handlers, and return serializable plain objects only.

- [ ] **Step 5: Run the database suite and build**

Run: `npm test -- src/main/db/database.test.ts`
Expected: PASS.

Run: `npm run build`
Expected: PASS with no TypeScript errors.

- [ ] **Step 6: Commit the data layer**

```powershell
git add -- src/main src/shared
git commit -m "feat: add local sqlite ledger data layer"
```

---

### Task 3: Build expense entry, history, edit, delete, and category management UI

**Files:**
- Create: `src/renderer/components/ExpenseForm.tsx`
- Create: `src/renderer/components/ExpenseList.tsx`
- Create: `src/renderer/components/CategoryPicker.tsx`
- Create: `src/renderer/components/CategoryManager.tsx`
- Create: `src/renderer/components/ConfirmDialog.tsx`
- Create: `src/renderer/formatters.ts`
- Create: `src/renderer/formatters.test.ts`
- Modify: `src/renderer/App.tsx`
- Modify: `src/renderer/styles.css`
- Modify: `src/shared/ipc.ts`

**Interfaces:**
- `formatFenToYuan(amountFen: number): string` returns a two-decimal RMB string.
- `parseYuanToFen(input: string): number` accepts up to two decimal places and rejects zero, negative, and malformed values.
- `ExpenseForm` calls `onSave(input: ExpenseInput)` and supports create and edit modes.
- `ExpenseList` calls `onEdit(record)` and `onDelete(id)`.

- [ ] **Step 1: Write failing formatter tests**

```ts
it('converts yuan to integer fen without floating-point drift', () => {
  expect(parseYuanToFen('12.50')).toBe(1250);
  expect(formatFenToYuan(1250)).toBe('¥12.50');
});

it('rejects invalid expense amounts', () => {
  expect(() => parseYuanToFen('0')).toThrow();
  expect(() => parseYuanToFen('-1')).toThrow();
  expect(() => parseYuanToFen('1.234')).toThrow();
});
```

- [ ] **Step 2: Run the formatter test and verify failure**

Run: `npm test -- src/renderer/formatters.test.ts`
Expected: FAIL because formatter functions do not exist.

- [ ] **Step 3: Implement formatters and form validation**

Use string parsing for yuan input, preserve integer fen internally, and show field-level Chinese validation messages.

- [ ] **Step 4: Implement the ledger screens**

Add a simple sidebar or top navigation for 首页、账单、统计、设置. Make “记一笔” the primary action. Require both category levels, show recent expenses grouped by date, and use a confirmation dialog before deletion.

- [ ] **Step 5: Implement category management**

Allow adding and renaming first-level and second-level categories. Deactivate instead of deleting categories referenced by expenses. Refresh category pickers after changes.

- [ ] **Step 6: Run all tests and build**

Run: `npm test`
Expected: PASS.

Run: `npm run build`
Expected: PASS.

- [ ] **Step 7: Commit the core user flow**

```powershell
git add -- src/renderer src/shared
git commit -m "feat: add expense entry and ledger management"
```

---

### Task 4: Add dashboard statistics, search, export, backup, restore, and packaging

**Files:**
- Create: `src/main/services/export-service.ts`
- Create: `src/main/services/backup-service.ts`
- Create: `src/main/services/export-service.test.ts`
- Create: `src/renderer/components/Dashboard.tsx`
- Create: `src/renderer/components/Statistics.tsx`
- Create: `src/renderer/components/DataManagement.tsx`
- Modify: `src/main/main.ts`
- Modify: `src/main/preload.ts`
- Modify: `src/shared/ipc.ts`
- Modify: `src/renderer/App.tsx`
- Modify: `package.json`

**Interfaces:**
- `getDashboardSummary(month: string)` returns total fen, daily totals, and category totals.
- `searchExpenses(query, filters)` returns date-grouped `ExpenseRecord[]`.
- `exportExpensesCsv(records)` returns UTF-8 CSV with a BOM and Chinese headers.
- `createBackup(targetPath)` copies a validated SQLite backup using SQLite backup API or a transaction-safe file copy.
- `restoreBackup(sourcePath)` validates schema before swapping, creates a safety backup of the current database, and leaves the current database intact on failure.

- [ ] **Step 1: Write failing export and summary tests**

```ts
it('exports RMB amounts and Chinese headers as CSV', () => {
  const csv = exportExpensesCsv([recordWithAmount(1250)]);
  expect(csv.startsWith('\uFEFF')).toBe(true);
  expect(csv).toContain('金额');
  expect(csv).toContain('12.50');
});

it('returns only the requested month in dashboard totals', () => {
  expect(getDashboardSummary('2026-08').totalFen).toBe(1250);
});
```

- [ ] **Step 2: Run focused tests and verify failure**

Run: `npm test -- src/main/services/export-service.test.ts`
Expected: FAIL because export and summary services do not exist.

- [ ] **Step 3: Implement summaries, filters, and CSV export**

Use parameterized SQL, exclude soft-deleted expenses, and convert integer fen only at the display/export boundary.

- [ ] **Step 4: Implement dashboard and statistics views**

Show current-month total, today total, category ranking, category share chart, daily trend, and monthly trend. Empty data states must explain how to add the first expense.

- [ ] **Step 5: Implement backup and restore safeguards**

Use native file dialogs. Before restore, validate that the source is a SQLite database with the required schema. Create a timestamped safety backup first. If validation or replacement fails, retain the current database and show a Chinese error message.

- [ ] **Step 6: Add Electron Builder packaging configuration**

Configure Windows NSIS and macOS DMG targets, app name “黑马记账”, stable application identifier, and package scripts. Do not claim macOS packaging is verified unless it is run on macOS.

- [ ] **Step 7: Run full verification**

Run: `npm test`
Expected: PASS.

Run: `npm run build`
Expected: PASS.

Run: `npm run dev`
Expected: Electron opens a local desktop window with the complete first-version flow.

Run on Windows: `npm run dist`
Expected: a Windows installer is generated.

Run on macOS separately: `npm run dist`
Expected: a macOS DMG is generated; verify on macOS hardware or macOS CI.

- [ ] **Step 8: Commit the completed first version**

```powershell
git add -- package.json src
git commit -m "feat: complete offline ledger MVP"
```

---

## Self-review checklist

- Product scope maps to Tasks 1–4: scaffold, persistence, core workflow, statistics/data management/packaging.
- RMB precision is consistently integer fen in persistence and two-decimal yuan at display/export boundaries.
- Category history survives deactivation.
- Restore failure cannot overwrite the active database.
- `.omx/` is explicitly excluded from staging.
- Windows packaging is verified locally; macOS packaging requires a macOS environment.
