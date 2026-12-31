import { app, BrowserWindow, dialog, ipcMain } from 'electron';
import { watch, type FSWatcher } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { listMarkdownFiles, readMarkdownFile, writeMarkdownFile } from '@openobsidian/vault-core';

const currentDir = fileURLToPath(new URL('.', import.meta.url));
const allowedRoots = new Set<string>();
const watchers = new Map<string, FSWatcher>();

let mainWindow: BrowserWindow | null = null;

function assertAllowedRoot(root: string): string {
  const resolved = path.resolve(root);
  if (!allowedRoots.has(resolved)) {
    throw new Error('Vault has not been authorized in this session');
  }
  return resolved;
}

async function createWindow(): Promise<void> {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 920,
    minWidth: 960,
    minHeight: 640,
    backgroundColor: '#1e1e1e',
    title: 'OpenObsidian',
    webPreferences: {
      preload: path.join(currentDir, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  mainWindow.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  if (process.env.OPENOBSIDIAN_DEV === '1') {
    await mainWindow.loadURL('http://localhost:5173');
  } else {
    await mainWindow.loadFile(path.join(currentDir, '../dist-renderer/index.html'));
  }
}

app.whenReady().then(async () => {
  ipcMain.handle('vault:select', async () => {
    const result = await dialog.showOpenDialog({
      properties: ['openDirectory', 'createDirectory'],
      title: 'Open Obsidian vault',
    });
    if (result.canceled || result.filePaths.length === 0) return null;
    const root = path.resolve(result.filePaths[0]!);
    allowedRoots.add(root);
    return root;
  });

  ipcMain.handle('vault:list', async (_event, root: string) => {
    return listMarkdownFiles(assertAllowedRoot(root));
  });

  ipcMain.handle('vault:read', async (_event, root: string, relativePath: string) => {
    return readMarkdownFile(assertAllowedRoot(root), relativePath);
  });

  ipcMain.handle(
    'vault:write',
    async (_event, root: string, relativePath: string, content: string) => {
      await writeMarkdownFile(assertAllowedRoot(root), relativePath, content);
    },
  );

  ipcMain.handle('vault:watch', async (_event, root: string) => {
    const resolved = assertAllowedRoot(root);
    const existing = watchers.get(resolved);
    if (existing) {
      existing.close();
      watchers.delete(resolved);
    }
    const watcher = watch(resolved, { recursive: true }, (_event, filename) => {
      if (filename && mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('vault:changed', filename);
      }
    });
    watchers.set(resolved, watcher);
  });

  await createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) void createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('before-quit', () => {
  for (const watcher of watchers.values()) watcher.close();
  watchers.clear();
  allowedRoots.clear();
});
