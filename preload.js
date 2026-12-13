const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('api', {
  load: () => ipcRenderer.invoke('load'),
  save: (donnees) => ipcRenderer.invoke('save', donnees),
  version: () => ipcRenderer.invoke('version')
})
