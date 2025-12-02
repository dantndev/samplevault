import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electron', {
  selectFolder: () => ipcRenderer.invoke('select-folder'),
  scanFolder: (folderPath: string, libraryName: string) => ipcRenderer.invoke('scan-folder', folderPath, libraryName),
  getSamples: (filters: any) => ipcRenderer.invoke('get-samples', filters),
  startDrag: (filePath: string) => ipcRenderer.invoke('start-drag', filePath),
  
  // Auth
  authCheck: () => ipcRenderer.invoke('auth-check'),
  authRegister: (creds: any) => ipcRenderer.invoke('auth-register', creds),
  authLogin: (creds: any) => ipcRenderer.invoke('auth-login', creds),
  
  // Database Updates
  toggleFavorite: (id: string) => ipcRenderer.invoke('toggle-favorite', id),
  getLibraries: () => ipcRenderer.invoke('get-libraries'),
});
