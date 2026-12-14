// Test de parcours dans la vraie application, contre une base de test locale (voir scripts/base-de-test/).
// Usage : AV_TEST=1 npx electron-vite build && node scripts/parcours.mjs <url> <cle-anon> <dossier-captures>
import { _electron as electron } from 'playwright-core'
import { mkdtempSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const [url, cle, captures = 'captures'] = process.argv.slice(2)
mkdirSync(captures, { recursive: true })
const attendre = (ms) => new Promise((r) => setTimeout(r, ms))
let n = 0
const verifier = (cond, message) => { if (!cond) throw new Error(`ÉCHEC : ${message}`); console.log(`ok  ${message}`) }

async function lancer(nom, v1) {
  const dossier = mkdtempSync(join(tmpdir(), `av-${nom}-`))
  writeFileSync(join(dossier, 'config.json'), JSON.stringify({ supabaseUrl: url, supabaseCle: cle, dossierSauvegardes: join(dossier, 'Sauvegardes') }))
  if (v1) writeFileSync(join(dossier, 'donnees.json'), JSON.stringify(v1))
  const app = await electron.launch({ args: ['.'], env: { ...process.env, AV_DATA_DIR: dossier } })
  const page = await app.firstWindow()
  await page.setViewportSize({ width: 1440, height: 900 })
  page.on('pageerror', (e) => console.log(`[${nom}] erreur page :`, e.message))
  page.on('console', (m) => m.type() === 'error' && !/websocket|realtime/i.test(m.text()) && console.log(`[${nom}] console :`, m.text()))
  return { app, page, dossier }
}
const capture = async (page, nom) => { await attendre(450); await page.screenshot({ path: join(captures, `${String(++n).padStart(2, '0')}-${nom}.png`) }) }
const aller = async (page, libelle) => { await page.locator('aside nav a, aside a').filter({ hasText: libelle }).first().click(); await attendre(500) }

// ---------------------------------------------------------------- Nath
const v1 = {
  vehicules: [{ id: 'a1', model: 'mt07', name: '', year: '2019', km: '21000', status: 'Achetée', buy: 4600, fees: 320, sell: 5900, dBuy: '2026-12-02', url: '', notes: 'Pneus à changer' }],
  'motos.cotes': { z900: 6200 },
  hypotheses: { target: 800, budget: 9000, disc: 15, rep: 250, misc: 80, age: 6, km: 40000, reg: 12, stat: 'part' }
}
const nath = await lancer('nath', v1)
let p = nath.page
await p.getByText('Créer un compte').click()
await p.getByLabel('Prénom').fill('Nath')
await p.getByLabel('E-mail').fill('nath@exemple.fr')
await p.getByLabel('Mot de passe').fill('motdepasse1')
await p.getByRole('button', { name: 'Créer mon compte' }).click()
await p.getByText('Activité de l’équipe').waitFor({ timeout: 15000 })
verifier(true, 'Nath crée son compte et entre dans l’application')
await capture(p, 'tableau-de-bord-vide')

await aller(p, 'Rechercher')
await p.getByText('Modèles suivis').waitFor()
await capture(p, 'rechercher')
await p.getByPlaceholder('MT-07, Z900').fill('mt07')
await p.keyboard.press('Enter')
await p.getByText('Analyser une annonce').waitFor()
await p.getByLabel('Prix affiché').fill('4800')
await p.getByLabel('Année', { exact: true }).fill('2019')
await p.getByLabel('Kilométrage').fill('22000')
await attendre(300)
await capture(p, 'fiche-modele-analyse')
await p.getByRole('button', { name: 'Enregistrer dans la base' }).click()
await p.getByText('Annonce enregistrée dans la base').waitFor()
verifier(true, 'annonce saisie depuis la fiche enregistrée')
await p.getByRole('button', { name: 'Ajouter à nos motos' }).click()
await p.getByRole('dialog').getByRole('button', { name: 'Enregistrer' }).click()
await p.getByText('Moto ajoutée').waitFor()
verifier(true, 'moto ajoutée depuis l’analyse')

// Recherche Leboncoin : notée dans l'activité (la fenêtre s'ouvre ; le site lui-même n'est pas joignable ici)
await p.getByRole('button', { name: 'Dans mon navigateur' }).isVisible()

await aller(p, 'Réglages')
await p.getByText('Reprise de la version 1').waitFor()
await p.getByRole('button', { name: 'Reprendre mes données' }).click()
await p.getByText(/Repris : 1 motos/).waitFor()
verifier(true, 'données de la version 1 reprises')
const equipe = p.locator('section').filter({ hasText: 'Ajouter un associé' })
await equipe.getByLabel('Prénom', { exact: true }).fill('Karim')
await equipe.getByLabel('E-mail').fill('karim@exemple.fr')
await p.getByRole('button', { name: 'Ajouter à l’équipe' }).click()
await p.getByText('karim@exemple.fr ·').waitFor()
verifier(true, 'Karim ajouté à l’équipe')
await p.getByRole('button', { name: 'Sauvegarder maintenant' }).click()
await p.getByText('Sauvegarde créée').waitFor()
const fichiers = readdirSync(join(nath.dossier, 'Sauvegardes'))
verifier(fichiers.some((f) => f.endsWith('-manuelle.json')) && fichiers.some((f) => f.endsWith('-auto.json')), `sauvegardes auto et manuelle écrites (${fichiers.length})`)
await capture(p, 'reglages')

// ---------------------------------------------------------------- Karim, sur un autre ordinateur
const karim = await lancer('karim')
let k = karim.page
await k.getByText('Créer un compte').click()
await k.getByLabel('Prénom').fill('Karim')
await k.getByLabel('E-mail').fill('karim@exemple.fr')
await k.getByLabel('Mot de passe').fill('motdepasse2')
await k.getByRole('button', { name: 'Créer mon compte' }).click()
await k.getByText('Activité de l’équipe').waitFor({ timeout: 15000 })
verifier(await k.getByText('a enregistré l’annonce').first().isVisible(), 'Karim voit l’activité de Nath')
await aller(k, 'Base d’annonces')
await k.getByRole('button', { name: 'Saisir une annonce' }).click()
const d = k.getByRole('dialog')
await d.getByLabel('Titre').fill('Kawasaki Z900 2018 akrapovic')
await d.getByLabel('Modèle').selectOption('z900')
await d.getByLabel('Prix affiché').fill('5400')
await d.getByLabel('Année').fill('2018')
await d.getByLabel('Kilométrage').fill('31000')
await d.getByLabel('Ville').fill('Lyon 69003')
await d.getByRole('button', { name: 'Enregistrer' }).click()
await k.getByText('Annonce enregistrée').waitFor()
verifier(true, 'Karim saisit une annonce')
await karim.app.close()
await nath.app.close()
console.log('PARCOURS OK')
