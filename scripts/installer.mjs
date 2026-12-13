// Copie l'application construite dans /Applications (remplace l'ancienne version).
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const dist = 'dist'
const dossierApp = readdirSync(dist).map(d => join(dist, d, 'Achat-Vente.app')).find(p => existsSync(p))
if (!dossierApp) { console.error('Application introuvable dans dist/. Lancez d’abord npm run app.'); process.exit(1) }

try { execFileSync('osascript', ['-e', 'tell application "Achat-Vente" to quit']) } catch {}
const cible = '/Applications/Achat-Vente.app'
if (existsSync(cible)) execFileSync('rm', ['-rf', cible])
execFileSync('ditto', [dossierApp, cible])
console.log('Installée :', cible)
