import { spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import { createWriteStream, existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { app } from 'electron'

/**
 * Mises à jour automatiques sous Windows.
 * Chaque version est déposée dans la base Supabase (dossier public « versions ») par la fabrication GitHub :
 * l'installeur est découpé en morceaux de moins de 50 Mo (limite de l'offre gratuite) et décrit par latest.json.
 * L'application télécharge les morceaux, vérifie l'empreinte SHA-512, puis installe en silence au redémarrage.
 */

export interface Publication { version: string; fichier: string; morceaux: string[]; sha512: string; taille: number; date: string }

/** 2.10.0 > 2.9.3 */
export function plusRecente(a: string, b: string): boolean {
  const pa = a.split('.').map(Number), pb = b.split('.').map(Number)
  for (let i = 0; i < 3; i++) if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) > (pb[i] || 0)
  return false
}

let installeurPret: string | null = null
let enCours = false

export async function verifierMiseAJour(supabaseUrl: string, prevenir: (version: string) => void) {
  if (process.platform !== 'win32' || !app.isPackaged || !supabaseUrl || enCours || installeurPret) return
  enCours = true
  try {
    const base = `${supabaseUrl.replace(/\/$/, '')}/storage/v1/object/public/versions`
    const r = await fetch(`${base}/latest.json?t=${Date.now()}`)
    if (!r.ok) return
    const p = (await r.json()) as Publication
    if (!plusRecente(p.version, app.getVersion())) return
    const dossier = join(app.getPath('temp'), 'achat-vente-maj')
    mkdirSync(dossier, { recursive: true })
    const cible = join(dossier, p.fichier)
    if (!(existsSync(cible) && empreinte(cible) === p.sha512)) {
      rmSync(cible, { force: true })
      const sortie = createWriteStream(cible)
      for (const m of p.morceaux) {
        const rep = await fetch(`${base}/${p.version}/${m}`)
        if (!rep.ok) throw new Error(`morceau ${m} : ${rep.status}`)
        const morceau = Buffer.from(await rep.arrayBuffer())
        await new Promise<void>((ok, ko) => sortie.write(morceau, (e) => (e ? ko(e) : ok())))
      }
      await new Promise<void>((ok) => sortie.end(ok))
      if (empreinte(cible) !== p.sha512) {
        rmSync(cible, { force: true })
        throw new Error('empreinte incorrecte')
      }
    }
    installeurPret = cible
    prevenir(p.version)
  } catch (e) {
    console.error('Mise à jour impossible :', e)
  } finally {
    enCours = false
  }
}

function empreinte(fichier: string) {
  return createHash('sha512').update(readFileSync(fichier)).digest('base64')
}

/** Lance l'installeur en silence (il relance l'application) et quitte. */
export function installerMiseAJour() {
  if (!installeurPret) return
  spawn(installeurPret, ['/S', '--force-run'], { detached: true, stdio: 'ignore' }).unref()
  app.quit()
}
