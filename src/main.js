const { app, BrowserWindow, WebContentsView, ipcMain } = require('electron');
const path = require('node:path');

// Evita que Google e YouTube recebam o marcador "Electron" no agente de usuário.
if (typeof app.userAgentFallback === 'string') {
  app.userAgentFallback = app.userAgentFallback.replace(/\s+Electron\/[\w.-]+/g, '');
}

const hasSingleInstanceLock = app.requestSingleInstanceLock();
let mainWindow = null;
let activeTabId = null;
let contentBounds = { x: 0, y: 0, width: 0, height: 0 };
const remoteTabs = new Map();

function isTrusted(event) {
  return Boolean(mainWindow && !mainWindow.isDestroyed() && event.sender === mainWindow.webContents);
}
function normalizeRemoteUrl(value) {
  const url = new URL(String(value || ''));
  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    throw new Error('O navegador aceita apenas endereços HTTP ou HTTPS.');
  }
  return url.href;
}
function applyBounds(view) {
  const width = Math.max(0, Math.round(contentBounds.width));
  const height = Math.max(0, Math.round(contentBounds.height));
  view.setBounds({
    x: Math.round(contentBounds.x),
    y: Math.round(contentBounds.y),
    width,
    height
  });
}
function setActiveNativeTab(tabId) {
  activeTabId = Number.isSafeInteger(Number(tabId)) ? Number(tabId) : null;
  for (const [id, view] of remoteTabs) {
    view.setVisible(id === activeTabId);
  }
}
function sendPageState(tabId, view, extra = {}) {
  if (!mainWindow || mainWindow.isDestroyed() || view.webContents.isDestroyed()) return;
  mainWindow.webContents.send('browser:page-state', {
    tabId,
    url: view.webContents.getURL(),
    title: view.webContents.getTitle(),
    isLoading: view.webContents.isLoading(),
    ...extra
  });
}
function removeNativeTab(tabId) {
  const id = Number(tabId);
  const view = remoteTabs.get(id);
  if (!view) return;
  remoteTabs.delete(id);
  try {
    if (mainWindow && !mainWindow.isDestroyed()) mainWindow.contentView.removeChildView(view);
    if (!view.webContents.isDestroyed()) view.webContents.destroy();
  } catch (_) {}
  if (activeTabId === id) activeTabId = null;
}
function createNativeTab(tabId, initialUrl) {
  const id = Number(tabId);
  if (!Number.isSafeInteger(id) || id < 1) throw new Error('Identificador de aba inválido.');
  const url = normalizeRemoteUrl(initialUrl);
  removeNativeTab(id);

  const view = new WebContentsView({
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });
  view.webContents.setUserAgent(app.userAgentFallback, 'pt-BR,pt;q=0.9,en-US;q=0.8');
  view.webContents.setWindowOpenHandler(({ url: target }) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('browser:new-window', { tabId: id, url: target });
    }
    return { action: 'deny' };
  });
  view.webContents.on('will-navigate', (event, target) => {
    if (!/^https?:\/\//i.test(target)) event.preventDefault();
  });
  view.webContents.on('will-redirect', (event, target) => {
    if (!/^https?:\/\//i.test(target)) event.preventDefault();
  });
  view.webContents.on('did-navigate', () => sendPageState(id, view));
  view.webContents.on('did-navigate-in-page', () => sendPageState(id, view));
  view.webContents.on('page-title-updated', () => sendPageState(id, view));
  view.webContents.on('did-fail-load', (_event, errorCode, errorDescription, validatedURL, isMainFrame) => {
    if (isMainFrame && errorCode !== -3) {
      sendPageState(id, view, { error: `${errorDescription} (${errorCode})`, failedUrl: validatedURL });
    }
  });

  remoteTabs.set(id, view);
  mainWindow.contentView.addChildView(view);
  applyBounds(view);
  view.setVisible(id === activeTabId);
  view.webContents.loadURL(url).catch(error => {
    sendPageState(id, view, { error: error.message, failedUrl: url });
  });
  return true;
}
function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 920,
    minWidth: 900,
    minHeight: 620,
    backgroundColor: '#ffffff',
    title: 'GBit Browser',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webviewTag: false
    }
  });
  mainWindow.loadFile(path.join(__dirname, 'index.html'));
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    mainWindow?.webContents.send('browser:new-window', { tabId: activeTabId, url });
    return { action: 'deny' };
  });
  mainWindow.on('resize', () => mainWindow?.webContents.send('browser:layout-needed'));
  mainWindow.on('closed', () => {
    for (const id of [...remoteTabs.keys()]) removeNativeTab(id);
    mainWindow = null;
  });
}

ipcMain.handle('browser:open-native-tab', (event, { tabId, url }) => {
  if (!isTrusted(event)) return false;
  return createNativeTab(tabId, url);
});
ipcMain.handle('browser:activate-native-tab', (event, tabId) => {
  if (!isTrusted(event)) return false;
  setActiveNativeTab(tabId);
  return true;
});
ipcMain.handle('browser:close-native-tab', (event, tabId) => {
  if (!isTrusted(event)) return false;
  removeNativeTab(tabId);
  return true;
});
ipcMain.handle('browser:navigate-native-tab', (event, { tabId, url }) => {
  if (!isTrusted(event)) return false;
  const view = remoteTabs.get(Number(tabId));
  if (!view) return false;
  const target = normalizeRemoteUrl(url);
  view.webContents.loadURL(target).catch(error => sendPageState(Number(tabId), view, { error: error.message, failedUrl: target }));
  return true;
});
ipcMain.handle('browser:back-native-tab', (event, tabId) => {
  if (!isTrusted(event)) return false;
  const history = remoteTabs.get(Number(tabId))?.webContents.navigationHistory;
  if (history?.canGoBack()) history.goBack();
  return true;
});
ipcMain.handle('browser:forward-native-tab', (event, tabId) => {
  if (!isTrusted(event)) return false;
  const history = remoteTabs.get(Number(tabId))?.webContents.navigationHistory;
  if (history?.canGoForward()) history.goForward();
  return true;
});
ipcMain.handle('browser:reload-native-tab', (event, tabId) => {
  if (!isTrusted(event)) return false;
  remoteTabs.get(Number(tabId))?.webContents.reload();
  return true;
});
ipcMain.handle('browser:set-content-bounds', (event, bounds) => {
  if (!isTrusted(event) || !bounds) return false;
  contentBounds = {
    x: Math.max(0, Number(bounds.x) || 0),
    y: Math.max(0, Number(bounds.y) || 0),
    width: Math.max(0, Number(bounds.width) || 0),
    height: Math.max(0, Number(bounds.height) || 0)
  };
  for (const view of remoteTabs.values()) applyBounds(view);
  return true;
});
ipcMain.handle('browser:fetch-news', async event => {
  if (!isTrusted(event)) return '';
  const response = await fetch('https://news.google.com/rss?hl=pt-BR&gl=BR&ceid=BR:pt-419', {
    headers: { 'User-Agent': 'GBitBrowser/0.2' },
    signal: AbortSignal.timeout(12000)
  });
  if (!response.ok) throw new Error(`Feed de notícias respondeu ${response.status}`);
  return response.text();
});

if (hasSingleInstanceLock) {
  app.on('second-instance', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });
  app.whenReady().then(() => {
    app.on('web-contents-created', (_event, contents) => {
      contents.on('will-attach-webview', event => event.preventDefault());
    });
    createMainWindow();
    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createMainWindow();
    });
  });
} else {
  app.quit();
}
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
