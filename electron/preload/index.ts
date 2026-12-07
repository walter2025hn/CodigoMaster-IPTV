import { contextBridge, ipcRenderer } from 'electron';
contextBridge.exposeInMainWorld('desktop', {
  toggleFullscreen: () => ipcRenderer.invoke('window:toggle-fullscreen'),
  openPlaylist: () => ipcRenderer.invoke('playlist:open'),\n  fetchPlaylistUrl: (url: string) => ipcRenderer.invoke('playlist:fetch-url', url),
  loadXtreamCatalog: (credentials: { server: string; username: string; password: string }) => ipcRenderer.invoke('xtream:catalog', credentials)
});