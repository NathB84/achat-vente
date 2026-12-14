// Dépose l'installeur Windows dans la base Supabase (dossier public « versions ») pour les mises à jour automatiques.
// Utilisé par la fabrication GitHub (.github/workflows/windows.yml). Variables : SUPABASE_URL, SUPABASE_SERVICE_KEY.
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'

const url = process.env.SUPABASE_URL?.replace(/\/$/, '')
const cle = process.env.SUPABASE_SERVICE_KEY
const version = JSON.parse(readFileSync('package.json', 'utf8')).version
const fichier = `Achat-Vente-Setup-${version}.exe`
if (!url || !cle) {
  console.log('SUPABASE_URL ou SUPABASE_SERVICE_KEY absents : installeur non publié pour les mises à jour.')
  process.exit(0)
}
const contenu = readFileSync(`dist/${fichier}`)
const TAILLE = 45 * 1024 * 1024 // sous la limite de 50 Mo par fichier de l'offre gratuite
const morceaux = []
async function deposer(chemin, corps, type) {
  const r = await fetch(`${url}/storage/v1/object/versions/${chemin}`, {
    method: 'POST',
    headers: { ...(cle.startsWith('sb_') ? {} : { Authorization: `Bearer ${cle}` }), apikey: cle, 'x-upsert': 'true', 'content-type': type, 'cache-control': 'no-cache' },
    body: corps
  })
  if (!r.ok) throw new Error(`${chemin} : ${r.status} ${await r.text()}`)
  console.log('déposé', chemin, corps.length)
}
for (let i = 0; i * TAILLE < contenu.length; i++) {
  const nom = `${fichier}.${String(i + 1).padStart(2, '0')}`
  await deposer(`${version}/${nom}`, contenu.subarray(i * TAILLE, (i + 1) * TAILLE), 'application/octet-stream')
  morceaux.push(nom)
}
const publication = { version, fichier, morceaux, sha512: createHash('sha512').update(contenu).digest('base64'), taille: contenu.length, date: new Date().toISOString() }
await deposer('latest.json', Buffer.from(JSON.stringify(publication, null, 2)), 'application/json')
console.log(`Version ${version} publiée pour les mises à jour Windows.`)
