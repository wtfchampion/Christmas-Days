const { app, BrowserWindow, Menu, ipcMain, nativeImage, screen } = require('electron');
const path = require('path');
const fs = require('fs');

// Ensure Windows taskbar groups and displays the game's own icon cleanly
if (process.platform === 'win32') {
  app.setAppUserModelId('com.champstudio.christmasdays');
}

let mainWindow = null;
let currentDisplayMode = 'borderless'; // Default: Borderless
let isRecreatingWindow = false;

function resolveGameIcon() {
  const candidates = [
    path.join(__dirname, 'public', 'game-icon.ico'),
    path.join(__dirname, 'dist', 'game-icon.ico'),
    path.join(__dirname, 'public', 'game-icon.png'),
    path.join(__dirname, 'dist', 'game-icon.png'),
    path.join(__dirname, 'public', 'game-logo.png'),
    path.join(__dirname, 'dist', 'game-logo.png'),
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) {
      const img = nativeImage.createFromPath(p);
      if (!img.isEmpty()) return img;
    }
  }
  return undefined;
}

function createMainWindow(mode = 'borderless') {
  currentDisplayMode = mode;
  const gameIcon = resolveGameIcon();
  const workArea = screen.getPrimaryDisplay().workArea;
  const isWindowed = mode === 'windowed';

  const win = new BrowserWindow({
    width: isWindowed ? 1280 : workArea.width,
    height: isWindowed ? 720 : workArea.height,
    x: isWindowed ? undefined : workArea.x,
    y: isWindowed ? undefined : workArea.y,
    minWidth: 960,
    minHeight: 540,
    frame: isWindowed,
    fullscreen: mode === 'fullscreen',
    center: isWindowed,
    title: 'Christmas Days — Champ Studio',
    backgroundColor: '#140507',
    icon: gameIcon,
    show: false,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'electron-preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  win.once('ready-to-show', () => {
    if (!win.isDestroyed()) {
      win.show();
    }
  });

  if (gameIcon) {
    win.setIcon(gameIcon);
  }

  Menu.setApplicationMenu(null);
  win.loadFile(path.join(__dirname, 'dist', 'index.html'));

  win.webContents.on('before-input-event', (event, input) => {
    if (input.key === 'F11' && input.type === 'keyDown') {
      const next = currentDisplayMode === 'fullscreen' ? 'borderless' : 'fullscreen';
      applyDisplayMode(next);
      event.preventDefault();
    }
  });

  win.on('closed', () => {
    if (mainWindow === win) {
      mainWindow = null;
    }
  });

  mainWindow = win;
  return win;
}

function applyDisplayMode(mode) {
  const normalized =
    mode === 'fullscreen' || mode === 'windowed' || mode === 'borderless'
      ? mode
      : 'borderless';
  const prevWasWindowed = currentDisplayMode === 'windowed';
  const nextIsWindowed = normalized === 'windowed';
  currentDisplayMode = normalized;

  if (!mainWindow || mainWindow.isDestroyed()) {
    createMainWindow(normalized);
    return currentDisplayMode;
  }

  // Recreate cleanly when toggling OS frame (Borderless <-> Windowed)
  if (prevWasWindowed !== nextIsWindowed) {
    const oldWin = mainWindow;
    isRecreatingWindow = true;
    createMainWindow(normalized);
    oldWin.destroy();
    isRecreatingWindow = false;
    return currentDisplayMode;
  }

  if (normalized === 'fullscreen') {
    mainWindow.setFullScreen(true);
  } else {
    mainWindow.setFullScreen(false);
    const workArea = screen.getPrimaryDisplay().workArea;
    mainWindow.setBounds(workArea);
  }
  return currentDisplayMode;
}

ipcMain.handle('get-display-mode', () => currentDisplayMode);
ipcMain.handle('set-display-mode', (_event, mode) => applyDisplayMode(mode));
ipcMain.handle('quit-app', () => {
  app.quit();
});

app.whenReady().then(() => {
  createMainWindow('borderless');

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow(currentDisplayMode);
    }
  });
});

app.on('window-all-closed', () => {
  if (!isRecreatingWindow && process.platform !== 'darwin') {
    app.quit();
  }
});
