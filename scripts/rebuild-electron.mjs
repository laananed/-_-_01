import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import process from 'node:process';

const projectRoot = process.cwd();
const localHome = path.join(projectRoot, '.electron-home');
mkdirSync(localHome, { recursive: true });

const executable = process.platform === 'win32' ? 'electron-rebuild.cmd' : 'electron-rebuild';
const result = spawnSync(executable, ['--force', '--which-module', 'better-sqlite3'], {
  cwd: projectRoot,
  env: { ...process.env, HOME: localHome, USERPROFILE: localHome },
  stdio: 'inherit',
  shell: process.platform === 'win32',
});

if (result.error) throw result.error;
process.exit(result.status ?? 1);
