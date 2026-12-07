import { app, BrowserWindow, dialog, ipcMain } from 'electron';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
type XtreamInput = { server: string; username: string; password: string };
function createWindow() {
  const win = new BrowserWindow({ width: 1480, height: 940, minWidth: 1080, minHeight: 680, backgroundColor: '#070b14', title: 'Código Master PC IPTV', icon: join(__dirname, '../../dist/codigo-master-eagle.ico'), webPreferences: { preload: join(__dirname, '../preload/index.js'), contextIsolation: true, nodeIntegration: false, sandbox: true } });
  win.setFullScreenable(true);
  win.webContents.on('before-input-event', (_event, input) => { if (input.type === 'keyDown' && input.key === 'F11') { win.setFullScreen(!win.isFullScreen()); } else if (input.type === 'keyDown' && input.key === 'Escape' && win.isFullScreen()) { win.setFullScreen(false); } });
  if (process.env.ELECTRON_RENDERER_URL) win.loadURL(process.env.ELECTRON_RENDERER_URL); else win.loadFile(join(__dirname, '../../dist/index.html'));
}
app.whenReady().then(() => { createWindow(); app.on('activate', () => { if (!BrowserWindow.getAllWindows().length) createWindow(); }); });
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
ipcMain.handle('window:toggle-fullscreen', (event) => { const win = BrowserWindow.fromWebContents(event.sender); if (win) win.setFullScreen(!win.isFullScreen()); });
const playlistStorePath = join(app.getPath('userData'), 'saved-playlists.json');
ipcMain.handle('playlist:load-saved', async () => { try { return JSON.parse(await readFile(playlistStorePath, 'utf8')); } catch (error) { if ((error as NodeJS.ErrnoException).code === 'ENOENT') return []; throw error; } });
ipcMain.handle('playlist:save-saved', async (_event, lists: unknown[]) => { await mkdir(app.getPath('userData'), { recursive: true }); await writeFile(playlistStorePath, JSON.stringify(lists), 'utf8'); return true; });
ipcMain.handle('playlist:fetch-url', async (_event, rawUrl:string) => { const parsed=new URL(String(rawUrl)); if(!['http:','https:'].includes(parsed.protocol)) throw new Error('Solo se permiten enlaces HTTP o HTTPS.'); const controller=new AbortController(); const timer=setTimeout(()=>controller.abort(),30000); try { const response=await fetch(parsed.toString(),{signal:controller.signal,headers:{'User-Agent':'CodigoMasterPCIPTV/1.0'}}); if(!response.ok) throw new Error('El servidor respondió '+response.status); const content=await response.text(); if(content.length>30*1024*1024) throw new Error('La lista supera el límite de 30 MB.'); return {content,name:decodeURIComponent(parsed.pathname.split('/').pop()||'Lista por URL')}; } finally { clearTimeout(timer); } });
ipcMain.handle('playlist:open', async () => { const r = await dialog.showOpenDialog({ properties: ['openFile'], filters: [{ name: 'Listas IPTV', extensions: ['m3u', 'm3u8', 'txt'] }] }); if (r.canceled || !r.filePaths[0]) return null; return { path: r.filePaths[0], content: await readFile(r.filePaths[0], 'utf8') }; });
ipcMain.handle('xtream:catalog', async (_event, input: XtreamInput) => {
  const server = input.server.trim().replace(/\/+$/, ''); if (!/^https?:\/\//i.test(server)) throw new Error('El servidor debe comenzar con http:// o https://');
  const base = server + '/player_api.php?username=' + encodeURIComponent(input.username) + '&password=' + encodeURIComponent(input.password);
  const request = async (action: string) => { const response = await fetch(base + '&action=' + action); if (!response.ok) throw new Error('Respuesta del servidor: ' + response.status); return response.json(); };
  const [live, movies, series] = await Promise.all([request('get_live_streams'), request('get_vod_streams'), request('get_series')]);
  return { live, movies, series, credentials: { server, username: input.username, password: input.password } };
});