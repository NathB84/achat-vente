// Accès à la base partagée Supabase. Toutes les lectures et écritures de données passent par ici.
import { createClient, type RealtimeChannel, type SupabaseClient } from '@supabase/supabase-js'
import { MODELES_INITIAUX } from '@shared/donnees-initiales'
import { ficheCatalogue } from '@shared/catalogue'
import { aujourdhui } from '@shared/format'
import { signalerChangement } from './donnees'
import { HYPOTHESES_DEFAUT, type Activite, type Annonce, type Hypotheses, type Membre, type Modele, type Moto, type PrixReleve, type StatutMoto } from '@shared/types'

let client: SupabaseClient | null = null
let canal: RealtimeChannel | null = null

export function initialiserBase(url: string, cle: string) {
  client = createClient(url, cle, { auth: { persistSession: true, autoRefreshToken: true, storageKey: 'achat-vente-session' } })
  return client
}
export const sb = () => {
  if (!client) throw new Error('Base non configurée.')
  return client
}

/** Après une écriture : les vues de cet ordinateur se rafraîchissent tout de suite (le collègue, via le temps réel). */
function ecrit(...tables: string[]) {
  for (const t of [...tables, 'activite']) signalerChangement(t)
}

function verifier<T>(r: { data: T; error: { message: string; code?: string } | null }): T {
  if (r.error) throw new Error(traduireErreur(r.error.message, r.error.code))
  return r.data
}
export function traduireErreur(m: string, code?: string) {
  if (/Invalid login credentials/i.test(m)) return 'E-mail ou mot de passe incorrect.'
  if (/User already registered/i.test(m)) return 'Un compte existe déjà avec cet e-mail : connectez-vous.'
  if (/Password should be at least/i.test(m)) return 'Le mot de passe doit faire au moins 6 caractères.'
  if (/Email not confirmed/i.test(m)) return 'E-mail pas encore confirmé : ouvrez le lien reçu par e-mail.'
  if (/Failed to fetch|NetworkError|fetch failed/i.test(m)) return 'Pas de connexion à la base (Internet coupé ?).'
  if (code === '23505' || /duplicate key/i.test(m)) return 'Cet élément existe déjà.'
  if (/row-level security/i.test(m)) return 'Accès refusé : ce compte ne fait pas partie de l’équipe.'
  return m
}

/** Lit une table entière, par pages de 1 000 lignes (limite de Supabase). */
async function toutLire<T>(table: string, ordre: string, asc = true): Promise<T[]> {
  const res: T[] = []
  for (let de = 0; ; de += 1000) {
    const page = verifier(await sb().from(table).select('*').order(ordre, { ascending: asc }).range(de, de + 999)) as T[]
    res.push(...page)
    if (page.length < 1000) return res
  }
}

// ---------------------------------------------------------------- Compte et équipe
export async function emailCourant(): Promise<string | null> {
  const { data } = await sb().auth.getSession()
  return data.session?.user.email?.toLowerCase() ?? null
}
export async function rejoindreEquipe(nom: string): Promise<boolean> {
  return verifier(await sb().rpc('rejoindre_equipe', { p_nom: nom })) as boolean
}
export const listerMembres = () => toutLire<Membre>('membres', 'ajoute_le')
export async function ajouterMembre(email: string, nom: string) {
  verifier(await sb().from('membres').insert({ email: email.trim().toLowerCase(), nom: nom.trim() }))
  ecrit('membres')
}
export async function renommerMembre(email: string, nom: string) {
  verifier(await sb().from('membres').update({ nom: nom.trim() }).eq('email', email))
  ecrit('membres')
}
export async function retirerMembre(email: string) {
  verifier(await sb().from('membres').delete().eq('email', email))
  ecrit('membres')
}

// ---------------------------------------------------------------- Réglages communs
export async function lireHypotheses(): Promise<Hypotheses> {
  const r = verifier(await sb().from('reglages').select('valeur').eq('cle', 'hypotheses').maybeSingle()) as { valeur: Partial<Hypotheses> } | null
  return { ...HYPOTHESES_DEFAUT, ...(r?.valeur ?? {}) }
}
export async function enregistrerHypotheses(h: Hypotheses) {
  verifier(await sb().from('reglages').upsert({ cle: 'hypotheses', valeur: h, maj_le: new Date().toISOString(), maj_par: await emailCourant() }))
  ecrit('reglages')
}

// ---------------------------------------------------------------- Modèles
export const listerModeles = () => toutLire<Modele>('modeles', 'nom')
/** Au tout premier lancement, la base reçoit les 20 fiches de départ. */
export async function semerModeles() {
  const { count } = await sb().from('modeles').select('id', { count: 'exact', head: true })
  if (count) return
  verifier(await sb().from('modeles').insert(MODELES_INITIAUX.map((m) => ({ ...m, suivi: true }))))
}
/** Fiche complète : création ou remplacement ; quelques champs seulement : modification. */
export async function enregistrerModele(m: Partial<Modele> & { id: string }) {
  const champs = { ...m, maj_le: new Date().toISOString(), maj_par: await emailCourant() }
  if (m.nom && m.prix_min !== undefined) verifier(await sb().from('modeles').upsert(champs))
  else verifier(await sb().from('modeles').update(champs).eq('id', m.id))
  ecrit('modeles')
}
export async function supprimerModele(id: string) {
  verifier(await sb().from('modeles').delete().eq('id', id))
  ecrit('modeles')
}

// ---------------------------------------------------------------- Annonces
export const listerAnnonces = () => toutLire<Annonce>('annonces', 'premiere_vue', false)
export async function lireAnnonce(id: string) {
  return verifier(await sb().from('annonces').select('*').eq('id', id).maybeSingle()) as Annonce | null
}
export async function historiquePrix(annonceId: string) {
  return verifier(await sb().from('annonces_prix').select('*').eq('annonce_id', annonceId).order('releve_le')) as PrixReleve[]
}
export type NouvelleAnnonce = Pick<Annonce, 'titre' | 'site' | 'url' | 'prix' | 'annee' | 'km' | 'ville' | 'modele_id'> & Partial<Pick<Annonce, 'notes' | 'statut' | 'premiere_vue'>>

/** Enregistre une annonce ; si son lien est déjà connu, met à jour le prix et la date de vérification. */
/** Un modèle du catalogue entre dans la base de l'équipe la première fois qu'une annonce ou une moto s'y rattache. */
export async function assurerModele(id: string | null | undefined) {
  const f = ficheCatalogue(id)
  if (!f) return
  const r = await sb().from('modeles').upsert({ ...f, suivi: false }, { onConflict: 'id', ignoreDuplicates: true })
  if (r.error) throw new Error(traduireErreur(r.error.message, r.error.code))
  ecrit('modeles')
}
const modelesAssures = new Set<string>()
async function assurerModeleUneFois(id: string | null | undefined) {
  if (!id || modelesAssures.has(id)) return
  await assurerModele(id)
  modelesAssures.add(id)
}

export async function enregistrerAnnonce(a: NouvelleAnnonce): Promise<{ annonce: Annonce; deja: boolean; ancienPrix: number | null }> {
  const url = a.url?.split('#')[0].trim() || null
  await assurerModeleUneFois(a.modele_id)
  if (url) {
    const existante = verifier(await sb().from('annonces').select('*').eq('url', url).maybeSingle()) as Annonce | null
    if (existante) {
      const maj = { modele_id: existante.modele_id ?? a.modele_id ?? null, prix: a.prix ?? existante.prix, annee: existante.annee ?? a.annee, km: a.km ?? existante.km, ville: existante.ville ?? a.ville, derniere_verif: aujourdhui(), statut: 'en_vente', fin_le: null, maj_le: new Date().toISOString() }
      const annonce = verifier(await sb().from('annonces').update(maj).eq('id', existante.id).select().single()) as Annonce
      ecrit('annonces')
      return { annonce, deja: true, ancienPrix: existante.prix }
    }
  }
  const annonce = verifier(await sb().from('annonces').insert({ ...a, url, ajoutee_par: await emailCourant() }).select().single()) as Annonce
  ecrit('annonces')
  return { annonce, deja: false, ancienPrix: null }
}
export async function modifierAnnonce(id: string, champs: Partial<Annonce>) {
  await assurerModeleUneFois(champs.modele_id)
  const a = verifier(await sb().from('annonces').update({ ...champs, maj_le: new Date().toISOString() }).eq('id', id).select().single()) as Annonce
  ecrit('annonces')
  return a
}
export async function changerStatutAnnonce(id: string, statut: Annonce['statut']) {
  return modifierAnnonce(id, { statut, fin_le: statut === 'en_vente' ? null : aujourdhui(), derniere_verif: aujourdhui() })
}
export async function supprimerAnnonce(id: string) {
  verifier(await sb().from('annonces').delete().eq('id', id))
  ecrit('annonces')
}

// ---------------------------------------------------------------- Nos motos
export const listerPrix = () => toutLire<PrixReleve>('annonces_prix', 'id')
export const listerMotos = () => toutLire<Moto>('motos', 'cree_le', false)
export async function enregistrerMoto(m: Partial<Moto>) {
  await assurerModeleUneFois(m.modele_id)
  const champs = { ...m, maj_le: new Date().toISOString(), maj_par: await emailCourant() }
  const r = m.id
    ? (verifier(await sb().from('motos').update(champs).eq('id', m.id).select().single()) as Moto)
    : (verifier(await sb().from('motos').insert({ ...champs, responsable: m.responsable ?? (await emailCourant()) }).select().single()) as Moto)
  ecrit('motos')
  return r
}
export async function changerStatutMoto(m: Moto, statut: StatutMoto) {
  const j = aujourdhui()
  return enregistrerMoto({ id: m.id, statut, date_achat: statut === 'Achetée' && !m.date_achat ? j : m.date_achat, date_vente: statut === 'Vendue' && !m.date_vente ? j : m.date_vente })
}
export async function supprimerMoto(id: string) {
  verifier(await sb().from('motos').delete().eq('id', id))
  ecrit('motos')
}

// ---------------------------------------------------------------- Recherches et activité
export async function noterRecherche(r: { texte: string; site: string; url: string; modele_id: string | null }) {
  await sb().from('recherches').insert(r) // une recherche non notée ne doit pas bloquer l'ouverture du site
  ecrit()
}
export async function activiteRecente(nombre = 40) {
  return verifier(await sb().from('activite').select('*').order('quand', { ascending: false }).limit(nombre)) as Activite[]
}

// ---------------------------------------------------------------- Temps réel
export function ecouterChangements(rappel: (table: string) => void) {
  canal?.unsubscribe()
  canal = sb()
    .channel('equipe')
    .on('postgres_changes', { event: '*', schema: 'public' }, (p) => rappel(p.table))
    .subscribe()
  return () => void canal?.unsubscribe()
}

/** Qui a l'application ouverte en ce moment (présence en temps réel, rien n'est écrit dans la base). */
export function suivrePresence(moi: { email: string; nom: string }, rappel: (emails: string[]) => void) {
  const presence = sb().channel('presence-equipe', { config: { presence: { key: moi.email.toLowerCase() } } })
  presence
    .on('presence', { event: 'sync' }, () => rappel(Object.keys(presence.presenceState()).map((e) => e.toLowerCase())))
    .subscribe((statut) => {
      if (statut === 'SUBSCRIBED') void presence.track({ nom: moi.nom, depuis: new Date().toISOString() })
    })
  return () => void presence.unsubscribe()
}

// ---------------------------------------------------------------- Sauvegarde complète
export const TABLES_SAUVEGARDE = ['membres', 'reglages', 'modeles', 'annonces', 'annonces_prix', 'motos', 'recherches', 'activite'] as const
export interface FichierSauvegarde { format: 'achat-vente'; version: 2; date: string; par: string | null; tables: Record<string, unknown[]> }

export async function exporterTout(): Promise<FichierSauvegarde> {
  const tables: Record<string, unknown[]> = {}
  for (const t of TABLES_SAUVEGARDE) tables[t] = await toutLire(t, t === 'membres' ? 'ajoute_le' : t === 'reglages' ? 'cle' : t === 'modeles' ? 'id' : t === 'recherches' || t === 'activite' ? 'quand' : t === 'annonces_prix' ? 'id' : 'cree_le')
  return { format: 'achat-vente', version: 2, date: new Date().toISOString(), par: await emailCourant(), tables }
}

/** Restaure une sauvegarde : ajoute ou remplace les éléments qu'elle contient, sans effacer ceux créés depuis. */
export async function restaurer(f: FichierSauvegarde) {
  if (f?.format !== 'achat-vente' || !f.tables) throw new Error('Ce fichier n’est pas une sauvegarde Achat-Vente.')
  const compte: Record<string, number> = {}
  for (const t of ['membres', 'reglages', 'modeles', 'annonces', 'motos'] as const) {
    const lignes = (f.tables[t] ?? []) as Record<string, unknown>[]
    for (let i = 0; i < lignes.length; i += 500) verifier(await sb().from(t).upsert(lignes.slice(i, i + 500)))
    compte[t] = lignes.length
  }
  ecrit('membres', 'reglages', 'modeles', 'annonces', 'motos')
  return compte
}

// ---------------------------------------------------------------- Reprise des données de la version 1
interface MotoV1 { model?: string; name?: string; year?: string | number; km?: string | number; status?: string; buy?: number; fees?: number; sell?: number; dBuy?: string; dSell?: string; url?: string; notes?: string }
interface ModeleV1 { id: string; n: string; brand?: string; s?: string; y?: string; cc?: number; cv?: number; a2?: number; liq?: number; px: [number, number]; py: [number, number]; q: string; r?: string[]; v?: string[]; p?: string[] }
const n = (x: unknown) => (x === '' || x === null || x === undefined || !Number.isFinite(Number(x)) ? null : Math.round(Number(x)))

export async function importerV1(texte: string, modelesConnus: Set<string>) {
  const d = JSON.parse(texte) as { vehicules?: MotoV1[]; 'modeles.perso'?: ModeleV1[]; 'motos.cotes'?: Record<string, number>; hypotheses?: Record<string, number | string> }
  const moi = await emailCourant()
  const perso = d['modeles.perso'] ?? []
  for (const m of perso) {
    await enregistrerModele({ id: m.id, nom: m.n, marque: m.brand || m.n.split(' ')[0], segment: m.s ?? null, annees: m.y ?? null, cc: m.cc ?? null, cv: m.cv ?? null, a2: !!m.a2, liquidite: m.liq ?? 2, prix_min: m.px[0], prix_max: m.px[1], annee_min: m.py[0], annee_max: m.py[1], recherche: m.q, risques: m.r ?? [], a_verifier: m.v ?? [], plus_values: m.p ?? [] })
    modelesConnus.add(m.id)
  }
  for (const [id, c] of Object.entries(d['motos.cotes'] ?? {})) if (modelesConnus.has(id)) await enregistrerModele({ id, cote_relevee: Math.round(c) })
  const statuts: StatutMoto[] = ['Repérée', 'Achetée', 'En vente', 'Vendue', 'Abandonnée']
  const motos = (d.vehicules ?? []).map((v) => ({
    modele_id: v.model && modelesConnus.has(v.model) ? v.model : null,
    nom: v.name || null,
    annee: n(v.year),
    km: n(v.km),
    statut: statuts.includes(v.status as StatutMoto) ? (v.status as StatutMoto) : 'Repérée',
    prix_achat: n(v.buy),
    frais: n(v.fees),
    prix_vente: n(v.sell),
    date_achat: v.dBuy || null,
    date_vente: v.dSell || null,
    url: v.url || null,
    notes: v.notes || null,
    responsable: moi,
    maj_par: moi
  }))
  if (motos.length) verifier(await sb().from('motos').insert(motos))
  ecrit('motos', 'modeles')
  const h = d.hypotheses
  if (h) {
    const correspondance: Record<string, keyof Hypotheses> = { target: 'marge_visee', budget: 'budget', disc: 'decote_achat', rep: 'remise_en_etat', misc: 'divers', age: 'age_vise', km: 'km_max', reg: 'region', stat: 'statut' }
    const actuelles = await lireHypotheses()
    const nouvelles = { ...actuelles } as Record<string, unknown>
    for (const [ancien, nouveau] of Object.entries(correspondance)) if (h[ancien] !== undefined) nouvelles[nouveau] = h[ancien]
    await enregistrerHypotheses(nouvelles as unknown as Hypotheses)
  }
  return { motos: motos.length, modeles: perso.length, cotes: Object.keys(d['motos.cotes'] ?? {}).length }
}
