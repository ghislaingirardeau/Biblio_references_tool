import { app, BrowserWindow, clipboard, ipcMain, nativeImage, shell } from 'electron';
import path from 'path';
import os from 'os';
import { fileURLToPath } from 'url';
import { createServer } from 'http';
import { randomBytes, createHash } from 'node:crypto';
import type { AddressInfo } from 'node:net';

// needed in case process is undefined under Linux
const platform = process.platform || os.platform();

const currentDir = fileURLToPath(new URL('.', import.meta.url));

let mainWindow: BrowserWindow | undefined;

// ==========================================
// CREATE MINI LOCAL SERVER TO LISTEN TO CHROME EXTENSION TO ADD WEB REFERENCE TO ELECTRON

const EXTENSION_ORIGIN = 'chrome-extension://' + process.env.EXTENSION_ID;
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID!;
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_ID_SECRET!;

const EXTENSION_BRIDGE_PORT = 32145;

/* --------------------------------------------------
  SERVER POUR AUTH GOOGLE SUR ELECTRON
  --------------------------------------------------
*/

async function getGoogleIdToken(): Promise<string> {
  const state = randomBytes(32).toString('hex');
  const nonce = randomBytes(32).toString('hex');

  // PKCE : protection de l'échange du code OAuth
  const codeVerifier = randomBytes(32).toString('base64url');

  const codeChallenge = createHash('sha256').update(codeVerifier).digest('base64url');

  let redirectUri = '';
  let resolveCode!: (code: string) => void;
  let rejectCode!: (error: Error) => void;

  const codePromise = new Promise<string>((resolve, reject) => {
    resolveCode = resolve;
    rejectCode = reject;
  });

  let timeout: ReturnType<typeof setTimeout> | undefined;

  const server = createServer((req, res) => {
    const callbackUrl = new URL(req.url ?? '/', redirectUri);

    if (callbackUrl.pathname !== '/oauth2callback') {
      res.writeHead(404);
      res.end();
      return;
    }

    // Vérification anti-CSRF
    if (callbackUrl.searchParams.get('state') !== state) {
      res.writeHead(400);
      res.end('Invalid state');
      rejectCode(new Error('OAuth state mismatch'));
      return;
    }

    const oauthError = callbackUrl.searchParams.get('error');

    if (oauthError) {
      res.writeHead(400, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end('Google Connection failed ! Contact support client');
      rejectCode(new Error(`Google OAuth error: ${oauthError}`));
      return;
    }

    const code = callbackUrl.searchParams.get('code');

    if (!code) {
      res.writeHead(400);
      res.end('Missing authorization code');
      rejectCode(new Error('Authorization code missing'));
      return;
    }

    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(`
      <h2>Connection succeed</h2>
      <p>Close this window and go back to My Bibliography tool.</p>
    `);

    resolveCode(code);
  });

  try {
    // Port dynamique, sans conflit avec ton extensionBridge
    await new Promise<void>((resolve, reject) => {
      server.once('error', reject);
      server.listen(0, '127.0.0.1', () => resolve());
    });

    const address = server.address() as AddressInfo;

    redirectUri = `http://127.0.0.1:${address.port}/oauth2callback`;

    const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');

    authUrl.search = new URLSearchParams({
      client_id: GOOGLE_CLIENT_ID,
      redirect_uri: redirectUri,
      response_type: 'code',
      scope: 'openid email profile',
      state,
      nonce,
      code_challenge: codeChallenge,
      code_challenge_method: 'S256',
    }).toString();

    // Ouvre le navigateur système Windows
    await shell.openExternal(authUrl.toString());

    // Attend le retour de Google (maximum 5 minutes)
    const timeoutPromise = new Promise<never>((_, reject) => {
      timeout = setTimeout(
        () => {
          reject(new Error('Google authentication timeout'));
        },
        5 * 60 * 1000,
      );
    });

    const code = await Promise.race([codePromise, timeoutPromise]);

    // Échange du code contre les tokens Google
    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        client_id: GOOGLE_CLIENT_ID,
        client_secret: GOOGLE_CLIENT_SECRET,
        code,
        code_verifier: codeVerifier,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }),
    });

    const tokens = await tokenResponse.json();

    if (!tokenResponse.ok || !tokens.id_token) {
      console.error('Erreur Google OAuth:', tokens);

      throw new Error(
        tokens.error_description || tokens.error || 'Unable to retrieve Google ID token',
      );
    }

    // Vérification des informations essentielles du jeton
    const payload = JSON.parse(
      Buffer.from(tokens.id_token.split('.')[1], 'base64url').toString('utf8'),
    );

    if (
      payload.aud !== GOOGLE_CLIENT_ID ||
      payload.nonce !== nonce ||
      payload.iss !== 'https://accounts.google.com' ||
      payload.exp * 1000 < Date.now()
    ) {
      throw new Error('Invalid Google ID token');
    }

    return tokens.id_token;
  } finally {
    if (timeout) clearTimeout(timeout);
    server.close();
  }
}

/* --------------------------------------------------
  SERVER POUR ECOUTER LES APPELS DE EXTENSION CHROME
  --------------------------------------------------
*/

const extensionBridge = createServer((req, res) => {
  void (async () => {
    // Autoriser CORS pour l'extension
    res.setHeader('Access-Control-Allow-Origin', EXTENSION_ORIGIN);
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return;
    }

    if (req.method === 'GET' && req.url === '/health') {
      res.writeHead(200, {
        'Content-Type': 'application/json',
      });

      res.end(JSON.stringify({ status: 'ok' }));
      return;
    }

    const origin = req.headers.origin;

    // Vérifier l'origine de l'extension
    if (origin !== EXTENSION_ORIGIN) {
      res.writeHead(403);
      res.end('Origin not allowed');
      return;
    }

    if (req.method !== 'POST' || req.url !== '/import-reference') {
      res.writeHead(404);
      res.end();
      return;
    }

    try {
      const chunks: Buffer[] = [];
      let totalSize = 0;

      for await (const chunk of req) {
        totalSize += chunk.length;

        if (totalSize > 1024 * 1024) {
          res.writeHead(413);
          res.end('Payload too large');
          return;
        }

        chunks.push(chunk);
      }

      const payload = JSON.parse(Buffer.concat(chunks).toString('utf-8'));

      if (!payload || typeof payload !== 'object') {
        res.writeHead(400);
        res.end('Invalid payload');
        return;
      }

      if (payload.URL) {
        const pageUrl = new URL(payload.URL);

        if (!['http:', 'https:'].includes(pageUrl.protocol)) {
          res.writeHead(400);
          res.end('Invalid URL');
          return;
        }
      }

      if (!mainWindow || mainWindow.isDestroyed()) {
        res.writeHead(503);
        res.end('Biblio Tool is unavailable');
        return;
      }

      // Transmettre les données à Vue
      mainWindow.webContents.send('extension:import-web-reference', payload);

      res.writeHead(202, {
        'Content-Type': 'application/json',
      });

      res.end(
        JSON.stringify({
          success: true,
          message: 'Reference received by Electron',
        }),
      );
    } catch (error) {
      console.error('Erreur Extension Bridge:', error);

      res.writeHead(400);
      res.end('Invalid request');
    }
  })();
});

// ==========================================

async function createWindow() {
  /**
   * Initial window options
   */
  mainWindow = new BrowserWindow({
    icon: path.resolve(currentDir, 'icons/icon.png'), // tray icon
    width: 1000,
    height: 600,
    useContentSize: true,
    webPreferences: {
      contextIsolation: true,
      // More info: https://v2.quasar.dev/quasar-cli-vite/developing-electron-apps/electron-preload-script
      preload: path.resolve(
        currentDir,
        path.join(
          process.env.QUASAR_ELECTRON_PRELOAD_FOLDER!,
          'electron-preload' + process.env.QUASAR_ELECTRON_PRELOAD_EXTENSION,
        ),
      ),
    },
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    console.log('Ouverture fenêtre secondaire :', url);

    return {
      action: 'allow',
    };
  });

  if (process.env.DEV) {
    await mainWindow.loadURL(process.env.APP_URL!);
  } else {
    await mainWindow.loadFile('index.html');
  }

  if (process.env.DEBUGGING) {
    // if on DEV or Production with debug enabled
    mainWindow.webContents.openDevTools();
  } /* else {
    // we're on production; no access to devtools pls
    mainWindow.webContents.on('devtools-opened', () => {
      mainWindow?.webContents.closeDevTools();
    });
  } */

  mainWindow.on('closed', () => {
    mainWindow = undefined;
  });
}

void app.whenReady().then(async () => {
  await createWindow();

  extensionBridge.listen(EXTENSION_BRIDGE_PORT, '127.0.0.1', () => {
    console.log(`Extension Bridge actif sur le port ${EXTENSION_BRIDGE_PORT}`);
  });

  extensionBridge.on('error', (error) => {
    console.error('Erreur Extension Bridge:', error);
  });
});

app.on('window-all-closed', () => {
  if (platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (mainWindow === undefined) {
    void createWindow();
  }
});

app.on('before-quit', () => {
  extensionBridge.close();
});

ipcMain.handle('auth:google', async () => {
  return {
    idToken: await getGoogleIdToken(),
  };
});

ipcMain.handle('read-clipboard', () => {
  return clipboard.readText();
});

// Récupérer l'image sélectionnée
ipcMain.handle('get-snipping-result', async () => {
  const items = await clipboard.read();

  for (const item of items) {
    const imageType = item.types.find((type) => type.startsWith('image/'));

    if (imageType) {
      const blob = (await item.getType(imageType)) as Blob;
      const buffer = Buffer.from(await blob.arrayBuffer());

      const image = nativeImage.createFromBuffer(buffer);

      if (!image.isEmpty()) {
        return image.toDataURL();
      }
    }
  }
});
