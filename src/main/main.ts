import { app, BrowserWindow, dialog, ipcMain } from 'electron';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openDatabase } from './db/database.js';
import { createCategoryRepository } from './db/category-repository.js';
import { createExpenseRepository } from './db/expense-repository.js';
import { exportExpensesCsv } from './services/export-service.js';
import { createBackup, validateBackup } from './services/backup-service.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function createWindow(): void {
  const window = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 960,
    minHeight: 640,
    title: '黑马记账',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  if (process.env.VITE_DEV_SERVER_URL) {
    void window.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    void window.loadFile(path.join(__dirname, '../../dist/index.html'));
  }
}

app.whenReady().then(() => {
  const db = openDatabase(app.getPath('userData'));
  const categories = createCategoryRepository(db);
  const expenses = createExpenseRepository(db);
  ipcMain.handle('health', () => ({ ok: true as const }));
  ipcMain.handle('categories:listEnabled', () => categories.listEnabled());
  ipcMain.handle('categories:create', (_event, name: string, parentId: number | null) => categories.create(name, parentId));
  ipcMain.handle('categories:rename', (_event, id: number, name: string) => categories.rename(id, name));
  ipcMain.handle('categories:deactivate', (_event, id: number) => categories.deactivate(id));
  ipcMain.handle('expenses:list', () => expenses.list());
  ipcMain.handle('expenses:create', (_event, input) => expenses.create(input));
  ipcMain.handle('expenses:update', (_event, id: number, input) => expenses.update(id, input));
  ipcMain.handle('expenses:delete', (_event, id: number) => expenses.softDelete(id));
  ipcMain.handle('data:exportCsv', async () => {
    const result = await dialog.showSaveDialog({ title: '导出账单', defaultPath: '黑马记账-账单.csv', filters: [{ name: 'CSV 文件', extensions: ['csv'] }] });
    if (!result.canceled && result.filePath) fs.writeFileSync(result.filePath, exportExpensesCsv(expenses.list()), 'utf8');
  });
  ipcMain.handle('data:backup', async () => {
    const result = await dialog.showSaveDialog({ title: '备份账本', defaultPath: '黑马记账备份.db', filters: [{ name: 'SQLite 数据库', extensions: ['db'] }] });
    if (!result.canceled && result.filePath) createBackup(db, result.filePath);
  });
  ipcMain.handle('data:restore', async () => {
    const result = await dialog.showOpenDialog({ title: '恢复账本', properties: ['openFile'], filters: [{ name: 'SQLite 数据库', extensions: ['db'] }] });
    if (!result.canceled && result.filePaths[0]) {
      validateBackup(result.filePaths[0]);
      const safetyPath = path.join(app.getPath('userData'), `ledger-before-restore-${Date.now()}.db`);
      createBackup(db, safetyPath);
      fs.copyFileSync(result.filePaths[0], path.join(app.getPath('userData'), 'ledger.db'));
    }
  });
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
