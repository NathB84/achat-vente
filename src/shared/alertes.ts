// Alertes calculées à partir de la base commune : bonnes affaires, baisses de prix, motos qui traînent.
import { analyserAnnonce } from './calculs'
import { euros } from './format'
import type { Annonce, Hypotheses, Modele, Moto, PrixReleve } from './types'

export type TypeAlerte = 'affaire' | 'baisse' | 'moto'
export interface Alerte {
  /** Identifiant stable : une alerte vue ne revient pas, sauf si la situation change (nouveau prix, nouveau palier). */
  id: string
  type: TypeAlerte
  titre: string
  detail: string
  date: string
  lien: string
}

const JOUR = 86400_000
/** Délais au-delà desquels une moto « traîne » dans une étape. */
export const DELAIS_MOTO = { Repérée: 7, Achetée: 21, 'En vente': 30 } as const

export function calculerAlertes(d: { annonces: Annonce[]; prix: PrixReleve[]; motos: Moto[]; modeles: Modele[]; hypotheses: Hypotheses; maintenant?: number }): Alerte[] {
  const maintenant = d.maintenant ?? Date.now()
  const modeles = new Map(d.modeles.map((m) => [m.id, m]))
  const res: Alerte[] = []

  // Prix relevés par annonce, du plus ancien au plus récent
  const historique = new Map<string, PrixReleve[]>()
  for (const p of [...d.prix].sort((a, b) => a.releve_le.localeCompare(b.releve_le) || a.id - b.id)) {
    const l = historique.get(p.annonce_id) ?? []
    l.push(p)
    historique.set(p.annonce_id, l)
  }

  for (const a of d.annonces) {
    if (a.statut !== 'en_vente' || a.prix === null) continue
    const m = a.modele_id ? modeles.get(a.modele_id) : undefined
    const nom = a.titre || m?.nom || 'Annonce'
    if (m) {
      const r = analyserAnnonce(m, d.hypotheses, { prix: a.prix, annee: a.annee, km: a.km })
      if (r.verdict === 'bonne')
        res.push({ id: `affaire:${a.id}:${a.prix}`, type: 'affaire', titre: `Bonne affaire : ${nom}`, detail: `${euros(a.prix)} · marge estimée ${euros(r.marge)}${a.ville ? ` · ${a.ville}` : ''}`, date: a.maj_le || a.premiere_vue, lien: `/annonces?id=${a.id}` })
    }
    const h = historique.get(a.id) ?? []
    if (h.length >= 2) {
      const [avant, dernier] = [h[h.length - 2], h[h.length - 1]]
      if (dernier.prix < avant.prix)
        res.push({ id: `baisse:${a.id}:${dernier.id}`, type: 'baisse', titre: `Prix en baisse : ${nom}`, detail: `${euros(avant.prix)} → ${euros(dernier.prix)} (−${euros(avant.prix - dernier.prix)})`, date: dernier.releve_le, lien: `/annonces?id=${a.id}` })
    }
  }

  for (const m of d.motos) {
    const delai = DELAIS_MOTO[m.statut as keyof typeof DELAIS_MOTO]
    if (!delai) continue
    const depuis = m.statut === 'Achetée' && m.date_achat ? m.date_achat : m.maj_le || m.cree_le
    const jours = Math.floor((maintenant - new Date(depuis).getTime()) / JOUR)
    if (jours < delai) continue
    const nom = m.nom || (m.modele_id ? modeles.get(m.modele_id)?.nom : null) || 'Moto'
    const conseil = m.statut === 'Repérée' ? 'on l’achète ou on abandonne ?' : m.statut === 'Achetée' ? 'à mettre en vente' : 'baisser le prix ou relancer l’annonce ?'
    // Un palier par délai écoulé : l'alerte revient si la moto traîne encore deux fois plus longtemps.
    const palier = Math.floor(jours / delai)
    res.push({ id: `moto:${m.id}:${m.statut}:${palier}`, type: 'moto', titre: `${nom} : ${m.statut.toLowerCase()} depuis ${jours} jours`, detail: conseil.charAt(0).toUpperCase() + conseil.slice(1), date: new Date(new Date(depuis).getTime() + palier * delai * JOUR).toISOString(), lien: `/motos?id=${m.id}` })
  }

  return res.sort((a, b) => b.date.localeCompare(a.date))
}
