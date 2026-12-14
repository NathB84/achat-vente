// Calculs de l'application : carte grise, cote, frais, marge. Aucun accès réseau ici.
import { REGIONS } from './donnees-initiales'
import { termesDe } from './catalogue'
import type { Hypotheses, Modele } from './types'

export const COTISATIONS_MICRO = 0.123

/** Chevaux fiscaux estimés d'une moto d'après sa cylindrée (la valeur réelle est en case P.6). */
export function cvDepuisCc(cc: number | null | undefined): number {
  const c = Number(cc) || 0
  if (!c) return 0
  if (c <= 125) return 1
  if (c <= 175) return 2
  if (c <= 250) return 3
  if (c <= 350) return 4
  if (c <= 500) return 5
  return 5 + Math.ceil((c - 500) / 125)
}

export const cvDuModele = (m: Pick<Modele, 'cv' | 'cc'>) => m.cv || cvDepuisCc(m.cc)

export type TypeDeuxRoues = 'moto' | 'cyclo' | 'elec'
export interface DetailCarteGrise { y1: number; y4: number; arrondi: number; y5: number; total: number; tarif: number; pro: boolean }

/** Carte grise d'un deux-roues : taxe régionale à demi-tarif, taxe de gestion 11 €, arrondi à l'euro, puis 2,76 €. */
export function carteGrise({ cv, region, type = 'moto', pro = false }: { cv: number; region: number; type?: TypeDeuxRoues; pro?: boolean }): DetailCarteGrise {
  if (pro) return { y1: 0, y4: 0, arrondi: 0, y5: 0, total: 0, tarif: 0, pro: true }
  const tarif = REGIONS[region]?.tarif ?? 0
  const y1 = type === 'moto' ? cv * tarif * 0.5 : 0
  const y4 = 11
  const arrondi = Math.round(y1 + y4)
  const y5 = 2.76
  return { y1, y4, arrondi, y5, total: Math.round((arrondi + y5) * 100) / 100, tarif, pro: false }
}

/** Cote estimée : interpolée entre les prix bas et haut selon l'année, corrigée du kilométrage et recalée sur la cote relevée. */
export function cote(m: Pick<Modele, 'prix_min' | 'prix_max' | 'annee_min' | 'annee_max' | 'cote_relevee'>, annee: number | null, km: number | null, maintenant = new Date().getFullYear()): number {
  const [bas, haut] = [m.prix_min, m.prix_max]
  const [a0, a1] = [m.annee_min, m.annee_max]
  const a = annee || a0
  const t = Math.min(1, Math.max(0, (a - a0) / (a1 - a0 || 1)))
  let v = bas + (haut - bas) * t
  const kmRef = Math.max(3000, (maintenant - a) * 4500)
  if (km) v -= Math.max(-0.06 * v, Math.min(0.25 * v, (km - kmRef) * 0.02))
  return m.cote_relevee ? v * (m.cote_relevee / ((bas + haut) / 2)) : v
}

export function frais(m: Pick<Modele, 'cv' | 'cc'>, h: Hypotheses, prixVente: number) {
  const cg = carteGrise({ cv: cvDuModele(m), region: h.region, pro: h.statut === 'pro' }).total
  const cotisations = h.statut !== 'part' ? prixVente * COTISATIONS_MICRO : 0
  return { cg, cotisations, remise: h.remise_en_etat, divers: h.divers, total: cg + cotisations + h.remise_en_etat + h.divers }
}

/** Potentiel d'un modèle avec les hypothèses de l'équipe (âge et kilométrage visés). */
export function potentiel(m: Modele, h: Hypotheses, maintenant = new Date().getFullYear()) {
  const annee = Math.min(m.annee_max, Math.max(m.annee_min, maintenant - h.age_vise))
  const km = Math.min(h.km_max, (maintenant - annee) * 4500)
  const c = cote(m, annee, km, maintenant)
  const achat = c * (1 - h.decote_achat / 100)
  const f = frais(m, h, c)
  const marge = c - achat - f.total
  return { annee, km, cote: c, achat, frais: f, marge, rentabilite: (marge / (achat + f.total)) * 100 }
}

export type Verdict = 'bonne' | 'juste' | 'chere'
export const LIBELLES_VERDICT: Record<Verdict, string> = { bonne: 'Bonne affaire', juste: 'Juste, à négocier', chere: 'Trop chère' }

/** Analyse d'une annonce précise : revente estimée, achat négocié (−8 %), frais et marge nette. */
export function analyserAnnonce(m: Modele, h: Hypotheses, a: { prix: number; annee: number | null; km: number | null; remise?: number | null }, maintenant = new Date().getFullYear()) {
  const annee = a.annee || potentiel(m, h, maintenant).annee
  const revente = cote(m, annee, a.km, maintenant)
  const cg = carteGrise({ cv: cvDuModele(m), region: h.region, pro: h.statut === 'pro' }).total
  const cotisations = h.statut !== 'part' ? revente * COTISATIONS_MICRO : 0
  const remise = a.remise ?? h.remise_en_etat
  const achat = Math.round((a.prix * 0.92) / 50) * 50
  const couts = cg + remise + h.divers + cotisations
  const marge = revente - achat - couts
  const achatMax = revente - couts - h.marge_visee
  const ecart = (1 - a.prix / revente) * 100
  const verdict: Verdict = marge >= h.marge_visee ? 'bonne' : marge >= h.marge_visee * 0.4 ? 'juste' : 'chere'
  return { annee, revente, achat, cg, cotisations, remise, divers: h.divers, couts, marge, achatMax, ecart, verdict }
}

export interface FiltresRecherche { texte: string; prixMin: number | null; prixMax: number | null; kmMax: number | null; anneeMin: number | null; anneeMax: number | null; tri: 'recent' | 'prix' | 'pertinence' }

export function filtresPourModele(m: Modele | null, h: Hypotheses, texteLibre = '', maintenant = new Date().getFullYear()): FiltresRecherche {
  const a0 = m ? Math.min(m.annee_max, Math.max(m.annee_min, maintenant - h.age_vise)) : maintenant - h.age_vise
  return {
    texte: m ? m.recherche : texteLibre,
    prixMin: null,
    prixMax: m ? Math.round(potentiel(m, h, maintenant).achat / 100) * 100 : Math.min(h.budget, 6000),
    kmMax: h.km_max,
    anneeMin: a0,
    anneeMax: maintenant,
    tri: 'recent'
  }
}

/** Recherche Leboncoin motos (catégorie 3), titre uniquement. */
export function urlLeboncoin(f: FiltresRecherche): string {
  const p = new URLSearchParams({ category: '3', text: f.texte, search_in: 'subject' })
  p.set('price', `${f.prixMin || 'min'}-${f.prixMax || 'max'}`)
  if (f.kmMax) p.set('mileage', `min-${f.kmMax}`)
  p.set('regdate', `${f.anneeMin || 'min'}-${f.anneeMax || 'max'}`)
  if (f.tri === 'recent') { p.set('sort', 'time'); p.set('order', 'desc') }
  else if (f.tri === 'prix') { p.set('sort', 'price'); p.set('order', 'asc') }
  return `https://www.leboncoin.fr/recherche?${p}`
}

export function urlAutoScout(f: FiltresRecherche): string {
  const p = new URLSearchParams({ q: f.texte, sort: f.tri === 'prix' ? 'price' : 'age', desc: f.tri === 'prix' ? '0' : '1' })
  if (f.prixMin) p.set('pricefrom', String(f.prixMin))
  if (f.prixMax) p.set('priceto', String(f.prixMax))
  if (f.kmMax) p.set('kmto', String(f.kmMax))
  if (f.anneeMin) p.set('fregfrom', String(f.anneeMin))
  if (f.anneeMax) p.set('fregto', String(f.anneeMax))
  return `https://www.autoscout24.fr/lst-moto?${p}`
}

/** Normalise un texte pour la recherche (sans accents ni ponctuation). */
export const normaliser = (s: string) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '')

export function trouverModeles(modeles: Modele[], q: string): Modele[] {
  const n = normaliser(q)
  if (!n) return []
  return modeles.filter((m) => normaliser(`${m.nom} ${m.recherche} ${m.id}`).includes(n) || n.includes(normaliser(m.recherche)))
}

/** Rattache une annonce à un modèle d'après son titre (le plus long terme de recherche trouvé gagne). */
export function modeleDepuisTitre(modeles: Modele[], titre: string | null): Modele | null {
  if (!titre) return null
  const n = normaliser(titre)
  let meilleur: Modele | null = null
  let longueur = 0
  for (const m of modeles) {
    for (const t of termesDe(m)) {
      const q = normaliser(t)
      if (q && n.includes(q) && q.length > longueur) {
        meilleur = m
        longueur = q.length
      }
    }
  }
  return meilleur
}

/** Contrôle de vraisemblance d'une annonce lue : une valeur douteuse est écartée plutôt qu'enregistrée. */
export function validerAnnonceLue(a: { prix: number | null; annee: number | null; km: number | null }, maintenant = new Date()) {
  const prix = a.prix !== null && a.prix >= 100 && a.prix <= 200_000 ? Math.round(a.prix) : null
  const annee = a.annee !== null && Number.isInteger(a.annee) && a.annee >= 1950 && a.annee <= maintenant.getFullYear() + 1 ? a.annee : null
  const km = a.km !== null && a.km >= 0 && a.km <= 500_000 ? Math.round(a.km) : null
  const manque = [prix === null && 'prix', annee === null && 'année', km === null && 'kilométrage'].filter(Boolean) as string[]
  return { prix, annee, km, manque }
}

/** Statistiques de prix d'une liste d'annonces (médiane, quartiles). */
export function statistiquesPrix(prix: number[]) {
  const t = prix.filter((p) => Number.isFinite(p)).sort((a, b) => a - b)
  if (!t.length) return null
  const q = (f: number) => {
    const i = (t.length - 1) * f
    const b = Math.floor(i)
    return t[b] + (t[Math.min(b + 1, t.length - 1)] - t[b]) * (i - b)
  }
  return { nombre: t.length, min: t[0], max: t[t.length - 1], mediane: q(0.5), q1: q(0.25), q3: q(0.75), moyenne: t.reduce((s, x) => s + x, 0) / t.length }
}

export const margeMoto = (m: { prix_vente: number | null; prix_achat: number | null; frais: number | null }) => (m.prix_vente || 0) - (m.prix_achat || 0) - (m.frais || 0)
