const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  isElectron: true,
  importGachaUrl: (url) => ipcRenderer.invoke('import-gacha-url', url),
  autoDetectWishUrl: () => ipcRenderer.invoke('auto-detect-wish-url'),
});
