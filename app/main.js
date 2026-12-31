/* Application Valmorne pour Mac et Windows.
   Elle ouvre le jeu en ligne : chaque mise à jour du jeu arrive donc toute seule, sans réinstaller.
   Hors connexion, elle utilise la dernière version gardée sur l'ordinateur. */
const { app, BrowserWindow, Menu, shell } = require('electron');
const path = require('path'), fs = require('fs');
const SITE = process.env.VALMORNE_SITE || 'https://fleursanux.github.io/Valmorne/';
app.commandLine.appendSwitch('force_high_performance_gpu');
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
if (!app.requestSingleInstanceLock()) app.quit();
let win;
/* photos et vidéos de l'onglet Bugs : rangées sans rien demander dans le dossier personnel, Valmorne/Bugs (pas d'autorisation du Mac à donner, contrairement à Téléchargements) */
const BUGS = () => path.join(app.getPath('home'), 'Valmorne', 'Bugs');
const memo = () => path.join(app.getPath('userData'), 'fenetre.json');
function ouvrir() {
  let f = { width: 1440, height: 900 };
  try { f = { ...f, ...JSON.parse(fs.readFileSync(memo(), 'utf8')) }; } catch (e) {}
  win = new BrowserWindow({ ...f, minWidth: 900, minHeight: 600, backgroundColor: '#030304', title: 'Valmorne', autoHideMenuBar: true, show: false,
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, backgroundThrottling: false, spellcheck: false } });
  if (f.plein) win.setFullScreen(true);
  win.webContents.setUserAgent(win.webContents.getUserAgent().replace(/ valmorne\/\S+/i, '') + ' Valmorne/' + app.getVersion());
  win.once('ready-to-show', () => win.show());
  win.on('close', () => { try { fs.writeFileSync(memo(), JSON.stringify({ ...win.getNormalBounds(), plein: win.isFullScreen() })); } catch (e) {} });
  /* le jeu reste dans la fenêtre ; tout autre lien s'ouvre dans le navigateur */
  const dehors = u => { if (/^https?:/.test(u)) shell.openExternal(u); };
  win.webContents.setWindowOpenHandler(({ url }) => { if (url.startsWith(SITE) && url.endsWith('#dossier-bugs')) { try { fs.mkdirSync(BUGS(), { recursive: true }); } catch (e) {} shell.openPath(BUGS()); } else dehors(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith(SITE)) { e.preventDefault(); dehors(url); } });
  win.webContents.session.setPermissionRequestHandler((w, p, ok) => ok(['fullscreen', 'pointerLock', 'clipboard-sanitized-write', 'persistent-storage'].includes(p)));
  win.webContents.on('did-fail-load', (e, code, d, url, principal) => { if (principal && code !== -3) { win.loadFile('attente.html'); setTimeout(() => win && !win.isDestroyed() && win.loadURL(SITE), 6000); } });
  win.webContents.on('before-input-event', (e, i) => { if (i.type === 'keyDown' && (i.key === 'F11' || (i.alt && i.key === 'Enter'))) { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); } });
  win.webContents.session.on('will-download', (e, item) => {
    const nom = path.basename(item.getFilename());
    if (!/^valmorne-\d+[\w-]*\.(jpg|mp4|webm|txt)$/.test(nom)) return;
    try { fs.mkdirSync(BUGS(), { recursive: true }); item.setSavePath(path.join(BUGS(), nom)); } catch (err) {}
  });
  win.loadURL(SITE);
}
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.whenReady().then(() => {
  try { fs.mkdirSync(BUGS(), { recursive: true }); } catch (e) {}
  const mac = process.platform === 'darwin';
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    ...(mac ? [{ role: 'appMenu', label: 'Valmorne' }] : []),
    { label: 'Édition', submenu: [{ role: 'copy', label: 'Copier' }, { role: 'paste', label: 'Coller' }, { role: 'selectAll', label: 'Tout sélectionner' }] },
    { label: 'Jeu', submenu: [{ label: 'Rechercher une mise à jour', click: () => win && win.loadURL(SITE) }, { role: 'togglefullscreen', label: 'Plein écran' }, ...(mac ? [] : [{ role: 'quit', label: 'Quitter' }])] }]));
  ouvrir();
  app.on('activate', () => { if (!BrowserWindow.getAllWindows().length) ouvrir(); });
});
/* la croix quitte vraiment : sinon l'ancienne version reste ouverte après une réinstallation */
app.on('window-all-closed', () => app.quit());
