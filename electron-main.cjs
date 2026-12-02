const { app, BrowserWindow, Menu } = require('electron');
const path = require('path');
const fs = require('fs');

function createMainWindow() {
  const rootLogo = path.join(__dirname, 'logo.png');
  const publicLogo = path.join(__dirname, 'public', 'logo.png');
  const iconPath = fs.existsSync(rootLogo) ? rootLogo : publicLogo;

  const win = new BrowserWindow({
    width: 1280,
    height: 720,
    minWidth: 960,
    minHeight: 540,
    title: 'Christmas Days — Champ Studio',
    backgroundColor: '#140507',
    icon: fs.existsSync(iconPath) ? iconPath : undefined,
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  Menu.setApplicationMenu(null);

  win.loadFile(path.join(__dirname, 'dist', 'index.html'));

  win.webContents.on('before-input-event', (event, input) => {
    if (input.key === 'F11' && input.type === 'keyDown') {
      win.setFullScreen(!win.isFullScreen());
      event.preventDefault();
    }
  });
}

app.whenReady().then(() => {
  createMainWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
