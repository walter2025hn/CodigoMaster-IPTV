import { contextBridge, ipcRenderer } from 'electron';
contextBridge.exposeInMainWorld('desktop', {
  openPlaylist: () => ipcRenderer.invoke('playlist:open'),
  savePlaylist: (content: string) => ipcRenderer.invoke('playlist:save', content)
});