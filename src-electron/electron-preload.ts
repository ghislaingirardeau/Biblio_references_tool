import { contextBridge, ipcRenderer } from 'electron';

/**
 * This file is used specifically for security reasons.
 * Here you can access Nodejs stuff and inject functionality into
 * the renderer thread (accessible there through the "window" object)
 *
 * WARNING!
 * If you import anything from node_modules, then make sure that the package is specified
 * in package.json > dependencies and NOT in devDependencies
 *
 * Example (injects window.myAPI.doAThing() into renderer thread):
 *
 *   import { contextBridge } from 'electron'
 *
 *   contextBridge.exposeInMainWorld('myAPI', {
 *     doAThing: () => {}
 *   })
 *
 * WARNING!
 * If accessing Node functionality (like importing @electron/remote) then in your
 * electron-main.ts you will need to set the following when you instantiate BrowserWindow:
 *
 * mainWindow = new BrowserWindow({
 *   // ...
 *   webPreferences: {
 *     // ...
 *     sandbox: false // <-- to be able to import @electron/remote in preload script
 *   }
 * }
 */

contextBridge.exposeInMainWorld('electronAPI', {
  // ==========================================
  // GOOGLE AUTHENTICATION

  signInWithGoogle: (): Promise<{ idToken: string }> => {
    return ipcRenderer.invoke('auth:google');
  },

  // ==========================================
  // TEXT CLIPBOARD
  readClipboard: (): Promise<string> => {
    return ipcRenderer.invoke('read-clipboard');
  },

  // ==========================================
  // SCREEN SNIPPING CAPTURE

  getSnippingResult: () => {
    return ipcRenderer.invoke('get-snipping-result');
  },

  // ==========================================
  // LISTEN TO CHROME EXTENSION TA ADD WEB REF

  onImportWebReference: (callback: (payload: unknown) => void) => {
    const listener = (_event: Electron.IpcRendererEvent, payload: unknown) => {
      callback(payload);
    };

    ipcRenderer.on('extension:import-web-reference', listener);

    // Permet de supprimer l'écouteur lorsque nécessaire
    return () => {
      ipcRenderer.removeListener('extension:import-web-reference', listener);
    };
  },
});
