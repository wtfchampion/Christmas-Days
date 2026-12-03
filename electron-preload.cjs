const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('desktopBridge', {
  isDesktop: true,
  getDisplayMode: () => ipcRenderer.invoke('get-display-mode'),
  setDisplayMode: (mode) => ipcRenderer.invoke('set-display-mode', mode),
  quitApp: () => ipcRenderer.invoke('quit-app'),
});
