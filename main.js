// Achat-Vente : processus principal (fenêtre, données locales, sauvegardes)
const { app, BrowserWindow, ipcMain, shell, Menu, nativeTheme } = require('electron')
const path = require('node:path')
const fs = require('node:fs')

const dossier = () => app.getPath('userData') // ~/Library/Application Support/Achat-Vente
const fichier = () => path.join(dossier(), 'donnees.json')
const dossierSauvegardes = () => path.join(dossier(), 'Sauvegardes')
const GARDER = 30 // sauvegardes quotidiennes conservées

function lire() {
  try { return JSON.parse(fs.readFileSync(fichier(), 'utf8')) } catch { return {} }
}

function jour() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function sauvegardeDuJour() {
  if (!fs.existsSync(fichier())) return
  fs.mkdirSync(dossierSauvegardes(), { recursive: true })
  const cible = path.join(dossierSauvegardes(), `donnees-${jour()}.json`)
  if (!fs.existsSync(cible)) fs.copyFileSync(fichier(), cible)
  const anciennes = fs.readdirSync(dossierSauvegardes()).filter(f => /^donnees-\d{4}-\d{2}-\d{2}\.json$/.test(f)).sort()
  for (const f of anciennes.slice(0, Math.max(0, anciennes.length - GARDER))) fs.rmSync(path.join(dossierSauvegardes(), f))
}

function ecrire(donnees) {
  fs.mkdirSync(dossier(), { recursive: true })
  const tmp = fichier() + '.tmp'
  fs.writeFileSync(tmp, JSON.stringify(donnees, null, 1))
  fs.renameSync(tmp, fichier())
  sauvegardeDuJour()
  return true
}

function ouvrirLien(url) {
  if (/^https:\/\//.test(url)) shell.openExternal(url)
}

function creerFenetre() {
  const win = new BrowserWindow({
    width: 1200,
    height: 840,
    minWidth: 760,
    minHeight: 560,
    title: 'Achat-Vente',
    titleBarStyle: 'hiddenInset',
    trafficLightPosition: { x: 18, y: 20 },
    backgroundColor: nativeTheme.shouldUseDarkColors ? '#000000' : '#f5f5f7',
    show: false,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true }
  })
  win.webContents.setWindowOpenHandler(({ url }) => { ouvrirLien(url); return { action: 'deny' } })
  win.webContents.on('will-navigate', (e, url) => {
    if (!url.startsWith('file://')) { e.preventDefault(); ouvrirLien(url) }
  })
  win.once('ready-to-show', () => win.show())
  win.loadFile(path.join(__dirname, 'renderer', 'index.html'))
}

function menu() {
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { role: 'appMenu' },
    {
      label: 'Fichier',
      submenu: [
        { label: 'Ouvrir le dossier des données', click: () => shell.openPath(dossier()) },
        { label: 'Ouvrir les sauvegardes', click: () => { fs.mkdirSync(dossierSauvegardes(), { recursive: true }); shell.openPath(dossierSauvegardes()) } }
      ]
    },
    { role: 'editMenu' },
    { role: 'viewMenu' },
    { role: 'windowMenu' }
  ]))
}

ipcMain.handle('load', () => lire())
ipcMain.handle('save', (_e, donnees) => ecrire(donnees))
ipcMain.handle('version', () => app.getVersion())

app.whenReady().then(() => {
  menu()
  try { sauvegardeDuJour() } catch {}
  creerFenetre()
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) creerFenetre() })
})
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit() })
