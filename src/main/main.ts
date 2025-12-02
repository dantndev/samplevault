import { app, BrowserWindow, ipcMain, dialog } from 'electron';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs/promises';
import { scanDirectory } from './scanner.js';
import { db } from './database.js';
import { setupAuthHandlers } from './auth.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Since main.js is in dist-electron/main/main.js, we need to go up two levels to find the root dist
process.env.DIST = path.join(__dirname, '../../dist');
process.env.PUBLIC = app.isPackaged ? process.env.DIST : path.join(process.env.DIST, '../public');

let win: BrowserWindow | null;

function createWindow() {
  win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
      webSecurity: false 
    },
    backgroundColor: '#09090b',
    titleBarStyle: 'hidden',
    titleBarOverlay: {
      color: '#09090b',
      symbolColor: '#e4e4e7'
    }
  });

  if (process.env.VITE_DEV_SERVER_URL) {
    win.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    // Fallback to localhost for dev if env var not set, or file for prod
    if (!app.isPackaged) {
       win.loadURL('http://localhost:5173');
    } else {
       // eslint-disable-next-line @typescript-eslint/ban-ts-comment
       // @ts-ignore
       win.loadFile(path.join(process.env.DIST!, 'index.html'));
    }
  }
}

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

app.whenReady().then(() => {
  createWindow();
  setupAuthHandlers();

  // IPC Handlers
  ipcMain.handle('select-folder', async () => {
    const result = await dialog.showOpenDialog(win!, {
      properties: ['openDirectory']
    });
    return result.canceled ? null : result.filePaths[0];
  });

  ipcMain.handle('scan-folder', async (_, folderPath, libraryName) => {
    try {
      // 1. Scan folder
      const samples = await scanDirectory(folderPath);
      
      // 2. Insert into DB
      // We'll do this in scanner or here. 
      // Let's assume scanDirectory returns enriched objects
      
      const insertedCount = await db.addSamples(samples, libraryName, folderPath);
      return { success: true, count: insertedCount };
    } catch (error: any) {
      console.error(error);
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('get-samples', async (_, filters) => {
    return await db.getSamples(filters);
  });

  ipcMain.handle('toggle-favorite', async (_, id) => {
    return await db.toggleFavorite(id);
  });

  ipcMain.handle('get-libraries', async () => {
    return await db.getLibraries();
  });
  
  ipcMain.handle('start-drag', (event, filePath) => {
    // For drag and drop to DAW
    event.sender.startDrag({
      file: filePath,
      icon: path.join(__dirname, '../../public/icon.png') // Placeholder or empty
    });
  });
});
