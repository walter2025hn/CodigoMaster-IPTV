import { contextBridge, ipcRenderer } from 'electron';
contextBridge.exposeInMainWorld('desktop', {
  openPlaylist: () => ipcRenderer.invoke('playlist:open'),
  loadXtreamCatalog: (credentials: { server: string; username: string; password: string }) => ipcRenderer.invoke('xtream:catalog', credentials)
});