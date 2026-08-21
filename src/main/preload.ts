import { contextBridge, ipcRenderer } from 'electron';
import type { LedgerApi } from '../shared/ipc.js';

const api: LedgerApi = {
  health: () => ipcRenderer.invoke('health'),
  categories: {
    listEnabled: () => ipcRenderer.invoke('categories:listEnabled'),
    create: (name, parentId) => ipcRenderer.invoke('categories:create', name, parentId),
    rename: (id, name) => ipcRenderer.invoke('categories:rename', id, name),
    deactivate: (id) => ipcRenderer.invoke('categories:deactivate', id),
  },
  expenses: {
    list: () => ipcRenderer.invoke('expenses:list'),
    create: (input) => ipcRenderer.invoke('expenses:create', input),
    update: (id, input) => ipcRenderer.invoke('expenses:update', id, input),
    delete: (id) => ipcRenderer.invoke('expenses:delete', id),
  },
  data: {
    exportCsv: () => ipcRenderer.invoke('data:exportCsv'),
    backup: () => ipcRenderer.invoke('data:backup'),
    restore: () => ipcRenderer.invoke('data:restore'),
  },
};

contextBridge.exposeInMainWorld('ledgerApi', api);
