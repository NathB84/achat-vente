// Test de parcours dans la vraie application, contre une base de test locale (voir scripts/base-de-test/).
// Usage : AV_TEST=1 npx electron-vite build && node scripts/parcours.mjs <url> <cle-anon> <dossier-captures>
import { _electron as electron } from 'playwright-core'
import { mkdtempSync, writeFileSync, readdirSync, readFileSync, mkdirSync } from 'node:fs'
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
  // Services de l'IGN simulés : géocodage (Lyon, Avignon) et itinéraire Avignon → Lyon
  await page.route('https://data.geopf.fr/**', (route) => {
    const u = new URL(route.request().url())
    if (u.pathname.startsWith('/geocodage')) {
      const q = (u.searchParams.get('q') ?? '').toLowerCase()
      const c = q.includes('lyon') ? [4.8357, 45.764] : q.includes('avignon') ? [4.8055, 43.9493] : null
      return route.fulfill({ json: { features: c ? [{ geometry: { coordinates: c } }] : [] } })
    }
    return route.fulfill({ json: { distance: 230.4, duration: 141.2 } })
  })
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
await p.evaluate(() => localStorage.setItem('av-delai-sauvegarde', '1500')) // copie de secours 1,5 s après un changement (2 min en vrai)
await p.reload()
await p.getByText('Créer un compte').click()
await p.getByLabel('Prénom').fill('Nath')
await p.getByLabel('E-mail').fill('nath@exemple.fr')
await p.getByLabel('Mot de passe').fill('motdepasse1')
await p.getByRole('button', { name: 'Créer mon compte' }).click()
await p.getByText('Activité de l’équipe').waitFor({ timeout: 15000 })
verifier(true, 'Nath crée son compte et entre dans l’application')
await capture(p, 'tableau-de-bord-vide')

await aller(p, 'Rechercher')
await p.getByRole('navigation', { name: 'Marques' }).getByText('Nos modèles suivis').waitFor()
await p.getByRole('navigation', { name: 'Marques' }).getByText('Kawasaki').click()
await p.getByRole('heading', { name: 'Kawasaki' }).waitFor()
verifier(await p.getByText('Roadster', { exact: true }).first().isVisible() && await p.getByText('Ninja 400 / Z400').isVisible(), 'Rechercher : marque Kawasaki, modèles rangés par catégorie')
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
verifier(await p.getByRole('button', { name: 'Sauvegarder maintenant' }).count() === 0, 'plus de bouton « Sauvegarder maintenant »')
await attendre(3000)
const fichiers = readdirSync(join(nath.dossier, 'Sauvegardes'))
verifier(fichiers.filter((f) => f.endsWith('-auto.json')).length >= 1, `copies de secours automatiques écrites (${fichiers.join(', ')})`)
const derniere = JSON.parse(readFileSync(join(nath.dossier, 'Sauvegardes', fichiers.sort().at(-1)), 'utf8'))
verifier(derniere.tables.membres.length === 2 && derniere.tables.motos.length >= 2, 'la dernière copie contient Karim et les motos (faite après les changements)')
await p.getByText(/Dernière copie/).waitFor()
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
await capture(k, 'karim-arrive')
verifier(await k.getByText(/a ajouté .* à nos motos|a enregistré l’annonce/).first().waitFor({ timeout: 8000 }).then(() => true, () => false), 'Karim voit l’activité de Nath')
await p.getByText('Karim vient de se connecter').waitFor({ timeout: 10000 })
verifier(true, 'Nath est prévenu que Karim vient de se connecter')
await p.locator('aside').getByText('En ligne').waitFor()
verifier(await k.locator('aside').getByText('En ligne').isVisible(), 'chacun voit l’autre « En ligne » dans la barre latérale')
await capture(p, 'nath-voit-karim-en-ligne')
await capture(k, 'karim-voit-nath-en-ligne')
await aller(k, 'Base d’annonces')
await k.getByRole('button', { name: 'Saisir une annonce' }).click()
const d = k.getByRole('dialog')
await d.getByLabel('Titre', { exact: true }).fill('Kawasaki Z900 2018 akrapovic')
await d.getByRole('combobox', { name: /^Modèle/ }).selectOption('z900')
await d.getByLabel('Prix affiché').fill('3600')
await d.getByLabel('Année').fill('2018')
await d.getByLabel('Kilométrage').fill('31000')
await d.getByLabel('Ville', { exact: true }).fill('Lyon 69003')
await d.getByRole('button', { name: 'Enregistrer' }).click()
await k.getByText('Annonce enregistrée').waitFor()
verifier(true, 'Karim saisit une annonce')
// Déplacement depuis Avignon : l'annonce de Lyon
await k.getByText('Kawasaki Z900 2018 akrapovic').first().click()
const dz = k.getByRole('dialog')
await dz.getByText('230 km · 2 h 21').waitFor({ timeout: 10000 })
verifier(await dz.getByText(/Aller-retour 461 km ≈ 138/).isVisible(), 'trajet Avignon → Lyon : 230 km, 2 h 21, aller-retour ≈ 138 €')
await capture(k, 'deplacement')
await k.keyboard.press('Escape')
await attendre(400)
verifier(await k.locator('tbody').getByText(/230 km · 138/).first().isVisible(), 'distance affichée dans la liste')
// Modèle du catalogue reconnu au titre : fiche et carte grise automatiques
await k.getByRole('button', { name: 'Saisir une annonce' }).click()
const d2 = k.getByRole('dialog')
await d2.getByLabel('Titre', { exact: true }).fill('Honda Hornet 600 ABS 2009')
verifier(await d2.getByRole('combobox', { name: /^Modèle/ }).inputValue() === 'hornet600', 'modèle du catalogue reconnu au titre (Hornet 600)')
await d2.getByText('Fiche Honda CB600F Hornet').waitFor()
const cgTexte = await d2.getByText(/^Carte grise : /).innerText()
verifier(/\d/.test(cgTexte) && await d2.getByText('Points forts').isVisible() && await d2.getByText('Options, versions et couleurs recherchées').isVisible(), `fiche automatique affichée (${cgTexte})`)
await d2.getByLabel('Prix affiché').fill('3900')
await d2.getByLabel('Année').fill('2009')
await capture(k, 'fiche-vehicule')
await d2.getByRole('button', { name: 'Enregistrer' }).click()
await k.getByText('Annonce enregistrée').first().waitFor()
await k.getByText(/^Honda CB600F Hornet · /).first().waitFor()
verifier(true, 'le modèle du catalogue a rejoint les modèles de l’équipe')
// Alertes : l'annonce de Karim est une bonne affaire, Nath la voit arriver
await p.reload() // la base de test n'envoie pas les changements en direct (Supabase le fait)
await p.locator('aside').waitFor()
const lienAlertes = p.locator('aside a').filter({ hasText: 'Alertes' })
const pastilleAlertes = lienAlertes.getByLabel(/non vue/)
await pastilleAlertes.waitFor({ timeout: 10000 })
verifier(true, `pastille d’alertes chez Nath (${await pastilleAlertes.getAttribute('aria-label')})`)
await aller(p, 'Alertes')
await p.getByText('Bonne affaire : Kawasaki Z900 2018 akrapovic').waitFor()
verifier(true, 'l’annonce de Karim apparaît en bonne affaire chez Nath')
await capture(p, 'alertes')
await p.getByRole('button', { name: 'Tout marquer comme vu' }).click()
await p.getByText('Tout est vu').waitFor()
verifier(await pastilleAlertes.count() === 0, 'tout marqué comme vu : la pastille disparaît')
await capture(p, 'alertes-vues')
await karim.app.close()
await p.locator('aside').getByText('Hors ligne').waitFor({ timeout: 10000 })
verifier(true, 'Karim passe « Hors ligne » chez Nath quand il ferme l’appli')
await capture(p, 'karim-hors-ligne')
await nath.app.close()
console.log('PARCOURS OK')
