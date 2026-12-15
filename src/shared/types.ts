// Types partagés entre l'interface, le processus principal et la base Supabase.
// Les noms de champs sont ceux des colonnes de la base (voir supabase/schema.sql).

export interface Modele {
  id: string
  nom: string
  marque: string
  segment: string | null
  annees: string | null
  cc: number | null
  cv: number | null
  a2: boolean
  liquidite: number
  prix_min: number
  prix_max: number
  annee_min: number
  annee_max: number
  recherche: string
  risques: string[]
  a_verifier: string[]
  plus_values: string[]
  suivi: boolean
  cote_relevee: number | null
  maj_le: string | null
  maj_par: string | null
}

export type StatutAnnonce = 'en_vente' | 'vendue' | 'retiree'
export const STATUTS_ANNONCE: { id: StatutAnnonce; libelle: string; couleur: string }[] = [
  { id: 'en_vente', libelle: 'En vente', couleur: '#34c759' },
  { id: 'vendue', libelle: 'Vendue', couleur: '#0a84ff' },
  { id: 'retiree', libelle: 'Retirée', couleur: '#8e8e93' }
]

export interface Annonce {
  id: string
  modele_id: string | null
  titre: string
  site: string | null
  url: string | null
  prix: number | null
  annee: number | null
  km: number | null
  ville: string | null
  statut: StatutAnnonce
  premiere_vue: string
  derniere_verif: string
  fin_le: string | null
  notes: string | null
  ajoutee_par: string | null
  cree_le: string
  maj_le: string
}

export interface PrixReleve {
  id: number
  annonce_id: string
  prix: number
  releve_le: string
  par: string | null
}

export const STATUTS_MOTO = ['Repérée', 'Achetée', 'En vente', 'Vendue', 'Abandonnée'] as const
export type StatutMoto = (typeof STATUTS_MOTO)[number]
export const COULEURS_STATUT_MOTO: Record<StatutMoto, string> = {
  Repérée: '#bf5af2',
  Achetée: '#ff9f0a',
  'En vente': '#0a84ff',
  Vendue: '#34c759',
  Abandonnée: '#8e8e93'
}

export interface Moto {
  id: string
  modele_id: string | null
  nom: string | null
  annee: number | null
  km: number | null
  statut: StatutMoto
  prix_achat: number | null
  frais: number | null
  prix_vente: number | null
  date_achat: string | null
  date_vente: string | null
  url: string | null
  annonce_id: string | null
  notes: string | null
  responsable: string | null
  cree_le: string
  maj_le: string
  maj_par: string | null
}

export type Statut = 'part' | 'micro' | 'pro'
export interface Hypotheses {
  marge_visee: number
  budget: number
  decote_achat: number
  remise_en_etat: number
  divers: number
  age_vise: number
  km_max: number
  region: number
  statut: Statut
  /** Point de départ des déplacements pour aller voir une moto. */
  depart_ville: string
  depart_lat: number
  depart_lon: number
  /** Coût d'un kilomètre en voiture (carburant, péages, usure), aller-retour compté. */
  cout_km: number
}
export const HYPOTHESES_DEFAUT: Hypotheses = {
  marge_visee: 700,
  budget: 6000,
  decote_achat: 15,
  remise_en_etat: 250,
  divers: 80,
  age_vise: 6,
  km_max: 40000,
  region: 12,
  statut: 'part',
  depart_ville: 'Avignon',
  depart_lat: 43.9493,
  depart_lon: 4.8055,
  cout_km: 0.3
}

export interface Membre {
  email: string
  nom: string
  ajoute_le: string
}

export interface Activite {
  id: number
  quand: string
  qui: string | null
  type: 'annonce' | 'moto' | 'modele' | 'recherche' | 'equipe'
  texte: string
  lien: string | null
}

/** Annonce lue dans la fenêtre Leboncoin / AutoScout24 (sur clic de l'utilisateur uniquement). */
export interface AnnonceLue {
  site: string
  url: string
  titre: string | null
  prix: number | null
  annee: number | null
  km: number | null
  ville: string | null
}

export interface Sauvegarde {
  fichier: string
  chemin: string
  date: string
  taille: number
}
