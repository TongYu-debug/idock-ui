const { contextBridge, ipcRenderer } = require('electron')
contextBridge.exposeInMainWorld('inspector', {
  minimize: () => ipcRenderer.send('inspector:minimize'),
  maximize: () => ipcRenderer.send('inspector:maximize'),
  close: () => ipcRenderer.send('inspector:close'),
  onMaximize: (callback) => ipcRenderer.on('inspector:maximized', (_event, state) => callback(state)),
  copy: (text) => ipcRenderer.invoke('inspector:copy', text),
})
