import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync, renameSync } from 'node:fs'
import { join } from 'node:path'
import { app, BrowserWindow, dialog, ipcMain, Menu, nativeTheme, shell } from 'electron'
import { SUPABASE_CLE_DEFAUT, SUPABASE_URL_DEFAUT } from '@shared/connexion'
import type { Sauvegarde } from '@shared/types'
import { ouvrirFenetreMarche, statutFenetreMarche } from './fenetre-marche'
import { installerMiseAJour, verifierMiseAJour } from './mises-a-jour'

app.setName('Achat-Vente')
app.commandLine.appendSwitch('lang', 'fr-FR')
if (process.env.AV_DATA_DIR) app.setPath('userData', process.env.AV_DATA_DIR)

// Sauvegardes conservées : les 30 plus récentes, puis la dernière de chaque jour pendant 90 jours.
const GARDER_RECENTES = 30
const GARDER_JOURS = 90
let fenetre: BrowserWindow | null = null

// ---------------------------------------------------------------- Connexion à la base
interface Config { supabaseUrl: string; supabaseCle: string; dossierSauvegardes: string | null }
const fichierConfig = () => join(app.getPath('userData'), 'config.json')
function lireConfig(): Config {
  let c: Partial<Config> = {}
  try { c = JSON.parse(readFileSync(fichierConfig(), 'utf8')) } catch { /* premier lancement */ }
  return { supabaseUrl: c.supabaseUrl || SUPABASE_URL_DEFAUT, supabaseCle: c.supabaseCle || SUPABASE_CLE_DEFAUT, dossierSauvegardes: c.dossierSauvegardes ?? null }
}
function ecrireConfig(maj: Partial<Config>) {
  const c = { ...lireConfig(), ...maj }
  mkdirSync(app.getPath('userData'), { recursive: true })
  writeFileSync(fichierConfig(), JSON.stringify(c, null, 2))
  return c
}

// ---------------------------------------------------------------- Sauvegardes (fichiers JSON sur cet ordinateur)
const dossierSauvegardes = () => lireConfig().dossierSauvegardes || join(app.getPath('documents'), 'Achat-Vente', 'Sauvegardes')
function listerSauvegardes(): Sauvegarde[] {
  const d = dossierSauvegardes()
  if (!existsSync(d)) return []
  return readdirSync(d)
    .filter((f) => /^achat-vente-.*\.json$/.test(f))
    .map((f) => {
      const s = statSync(join(d, f))
      return { fichier: f, chemin: join(d, f), date: s.mtime.toISOString(), taille: s.size }
    })
    .sort((a, b) => b.date.localeCompare(a.date))
}
function nettoyerSauvegardes() {
  const jours = new Set<string>()
  const limite = Date.now() - GARDER_JOURS * 86400_000
  listerSauvegardes().forEach((s, i) => {
    const jour = s.date.slice(0, 10)
    const garder = i < GARDER_RECENTES || (!jours.has(jour) && new Date(s.date).getTime() > limite)
    jours.add(jour)
    if (!garder) rmSync(s.chemin, { force: true })
  })
}
function ecrireSauvegarde(contenu: string, raison: string): Sauvegarde {
  const d = dossierSauvegardes()
  mkdirSync(d, { recursive: true })
  const t = new Date()
  const p = (n: number) => String(n).padStart(2, '0')
  const nom = `achat-vente-${t.getFullYear()}-${p(t.getMonth() + 1)}-${p(t.getDate())}-${p(t.getHours())}h${p(t.getMinutes())}-${raison.replace(/[^a-z0-9-]/gi, '')}.json`
  const tmp = join(d, `${nom}.tmp`)
  writeFileSync(tmp, contenu)
  renameSync(tmp, join(d, nom))
  nettoyerSauvegardes()
  return listerSauvegardes().find((s) => s.fichier === nom)!
}

// ---------------------------------------------------------------- Fenêtre
function ouvrirLien(url: string) {
  if (/^https:\/\//.test(url)) void shell.openExternal(url)
}

function creerFenetre() {
  const mac = process.platform === 'darwin'
  fenetre = new BrowserWindow({
    width: 1320,
    height: 880,
    minWidth: 980,
    minHeight: 620,
    title: 'Achat-Vente',
    titleBarStyle: mac ? 'hiddenInset' : 'default',
    trafficLightPosition: { x: 18, y: 18 },
    autoHideMenuBar: !mac,
    backgroundColor: nativeTheme.shouldUseDarkColors ? '#161618' : '#f5f5f7',
    show: false,
    icon: mac ? undefined : join(__dirname, '../../resources/icon.png'),
    webPreferences: { preload: join(__dirname, '../preload/index.js'), contextIsolation: true, sandbox: true }
  })
  fenetre.webContents.setWindowOpenHandler(({ url }) => {
    ouvrirLien(url)
    return { action: 'deny' }
  })
  fenetre.webContents.on('will-navigate', (e, url) => {
    if (!url.startsWith('file://') && !url.startsWith('http://localhost')) {
      e.preventDefault()
      ouvrirLien(url)
    }
  })
  fenetre.once('ready-to-show', () => fenetre?.show())
  if (process.env.ELECTRON_RENDERER_URL) void fenetre.loadURL(process.env.ELECTRON_RENDERER_URL)
  else void fenetre.loadFile(join(__dirname, '../renderer/index.html'))
  fenetre.on('closed', () => (fenetre = null))
}

function menu() {
  const mac = process.platform === 'darwin'
  const aller = (route: string) => () => fenetre?.webContents.send('av:naviguer', route)
  Menu.setApplicationMenu(
    Menu.buildFromTemplate([
      ...(mac ? [{ role: 'appMenu' as const }] : []),
      {
        label: 'Fichier',
        submenu: [
          { label: 'Rechercher un modèle', accelerator: 'CmdOrCtrl+K', click: aller('#palette') },
          { type: 'separator' },
          { label: 'Ouvrir le dossier des sauvegardes', click: () => { mkdirSync(dossierSauvegardes(), { recursive: true }); void shell.openPath(dossierSauvegardes()) } },
          ...(mac ? [] : [{ type: 'separator' as const }, { role: 'quit' as const, label: 'Quitter' }])
        ]
      },
      { role: 'editMenu' },
      { role: 'viewMenu' },
      { role: 'windowMenu' }
    ])
  )
}

// ---------------------------------------------------------------- Appels de l'interface
ipcMain.handle('av:config', () => lireConfig())
ipcMain.handle('av:config-ecrire', (_e, maj: Partial<Config>) => ecrireConfig(maj))
ipcMain.handle('av:version', () => app.getVersion())
ipcMain.handle('av:pastille', (_e, n: number) => void app.setBadgeCount(Math.max(0, Math.floor(n) || 0)))
ipcMain.handle('av:premier-plan', () => {
  if (!fenetre) return
  if (fenetre.isMinimized()) fenetre.restore()
  fenetre.show()
  fenetre.focus()
})
ipcMain.handle('av:plateforme', () => process.platform)
ipcMain.handle('av:lien', (_e, url: string) => ouvrirLien(url))
ipcMain.handle('av:marche', (_e, o: { titre: string; url: string }) => {
  ouvrirFenetreMarche({ ...o, surAnnonce: (id, a) => fenetre?.webContents.send('av:annonce-lue', id, a) })
})
ipcMain.handle('av:marche-statut', (_e, id: number, texte: string, ok: boolean) => statutFenetreMarche(id, texte, ok))
ipcMain.handle('av:sauvegardes', () => ({ dossier: dossierSauvegardes(), liste: listerSauvegardes() }))
ipcMain.handle('av:sauvegarde-ecrire', (_e, contenu: string, raison: string) => ecrireSauvegarde(contenu, raison))
ipcMain.handle('av:sauvegarde-lire', async (_e, chemin: string | null) => {
  let c = chemin
  if (!c) {
    const r = await dialog.showOpenDialog(fenetre!, { title: 'Choisir une sauvegarde', defaultPath: dossierSauvegardes(), filters: [{ name: 'Sauvegarde Achat-Vente', extensions: ['json'] }], properties: ['openFile'] })
    if (r.canceled || !r.filePaths[0]) return null
    c = r.filePaths[0]
  }
  return readFileSync(c, 'utf8')
})
ipcMain.handle('av:sauvegarde-dossier', async () => {
  const r = await dialog.showOpenDialog(fenetre!, { title: 'Dossier des sauvegardes', defaultPath: dossierSauvegardes(), properties: ['openDirectory', 'createDirectory'] })
  if (r.canceled || !r.filePaths[0]) return null
  ecrireConfig({ dossierSauvegardes: r.filePaths[0] })
  return r.filePaths[0]
})
ipcMain.handle('av:sauvegarde-ouvrir', () => {
  mkdirSync(dossierSauvegardes(), { recursive: true })
  void shell.openPath(dossierSauvegardes())
})
// Données de la version 1 (fichier local), pour les verser dans la base commune
ipcMain.handle('av:donnees-v1', () => {
  const f = join(app.getPath('userData'), 'donnees.json')
  return existsSync(f) ? readFileSync(f, 'utf8') : null
})
ipcMain.handle('av:donnees-v1-archiver', () => {
  const f = join(app.getPath('userData'), 'donnees.json')
  if (existsSync(f)) renameSync(f, join(app.getPath('userData'), 'donnees-v1-importees.json'))
})

// ---------------------------------------------------------------- Mises à jour automatiques (Windows)
function verifierMisesAJour() {
  void verifierMiseAJour(lireConfig().supabaseUrl, (v) => fenetre?.webContents.send('av:mise-a-jour', v))
}
ipcMain.handle('av:installer-mise-a-jour', () => installerMiseAJour())

app.whenReady().then(() => {
  menu()
  creerFenetre()
  setTimeout(verifierMisesAJour, 10_000)
  setInterval(verifierMisesAJour, 3 * 3600_000)
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) creerFenetre()
  })
})
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
