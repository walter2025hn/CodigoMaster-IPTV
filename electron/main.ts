import { app, BrowserWindow, ipcMain, dialog } from 'electron';
import { join } from 'node:path';
import { readFile, writeFile } from 'node:fs/promises';
function createWindow() {
  const win = new BrowserWindow({ width: 1440, height: 900, minWidth: 1050, minHeight: 680, backgroundColor: '#080d19', title: 'Código Master PC', webPreferences: { preload: join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true } });
  if (process.env.ELECTRON_RENDERER_URL) win.loadURL(process.env.ELECTRON_RENDERER_URL); else win.loadFile(join(__dirname, '../dist/index.html'));
}
app.whenReady().then(() => { createWindow(); app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); }); });
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
ipcMain.handle('playlist:open', async () => { const result = await dialog.showOpenDialog({ properties: ['openFile'], filters: [{ name: 'Listas IPTV', extensions: ['m3u', 'm3u8', 'txt'] }] }); if (result.canceled || !result.filePaths[0]) return null; return { path: result.filePaths[0], content: await readFile(result.filePaths[0], 'utf8') }; });
ipcMain.handle('playlist:save', async (_event, content: string) => { const result = await dialog.showSaveDialog({ defaultPath: 'mi-lista.m3u', filters: [{ name: 'M3U', extensions: ['m3u'] }] }); if (!result.canceled && result.filePath) await writeFile(result.filePath, content, 'utf8'); return !result.canceled; });