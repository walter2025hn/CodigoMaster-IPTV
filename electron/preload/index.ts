import { contextBridge, ipcRenderer } from 'electron';
contextBridge.exposeInMainWorld('desktop', {
  toggleFullscreen: () => ipcRenderer.invoke('window:toggle-fullscreen'),
  openPlaylist: () => ipcRenderer.invoke('playlist:open'),\n  fetchPlaylistUrl: (url: string) => ipcRenderer.invoke('playlist:fetch-url', url),\n  loadSavedPlaylists: () => ipcRenderer.invoke('playlist:load-saved'),\n  saveSavedPlaylists: (lists: unknown[]) => ipcRenderer.invoke('playlist:save-saved', lists),
  loadXtreamCatalog: (credentials: { server: string; username: string; password: string }) => ipcRenderer.invoke('xtream:catalog', credentials)
});