import { contextBridge, ipcRenderer } from 'electron';
import type { OpenObsidianBridge } from './types.js';

const bridge: OpenObsidianBridge = {
  selectVault: () => ipcRenderer.invoke('vault:select'),
  listFiles: (root) => ipcRenderer.invoke('vault:list', root),
  readFile: (root, relativePath) => ipcRenderer.invoke('vault:read', root, relativePath),
  writeFile: (root, relativePath, content) =>
    ipcRenderer.invoke('vault:write', root, relativePath, content),
  watchVault: (root) => ipcRenderer.invoke('vault:watch', root),
  onVaultChanged: (callback) => {
    const listener = (_event: Electron.IpcRendererEvent, relativePath: string) =>
      callback(relativePath);
    ipcRenderer.on('vault:changed', listener);
    return () => ipcRenderer.removeListener('vault:changed', listener);
  },
};

contextBridge.exposeInMainWorld('openObsidian', bridge);
