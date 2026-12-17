const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('openmuse', {
  getSettings: () => ipcRenderer.invoke('settings:get'),
  saveSettings: (s) => ipcRenderer.invoke('settings:save', s),
  importVpn: (name, text) => ipcRenderer.invoke('vpn:import', { name, text }),
});
