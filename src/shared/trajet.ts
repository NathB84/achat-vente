// Déplacement pour aller voir une moto : distance, durée et coût depuis le point de départ de l'équipe.
import type { Hypotheses } from './types'

export interface Point { lat: number; lon: number }
export interface Itineraire { km: number; minutes: number; /** true : estimé à vol d'oiseau, faute d'itinéraire routier. */ estime: boolean }

/** Distance à vol d'oiseau en kilomètres (formule de haversine). */
export function volOiseau(a: Point, b: Point) {
  const r = Math.PI / 180
  const dLat = (b.lat - a.lat) * r
  const dLon = (b.lon - a.lon) * r
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLon / 2) ** 2
  return 2 * 6371 * Math.asin(Math.sqrt(h))
}

/** Sans itinéraire routier : la route fait en moyenne 1,3 fois le vol d'oiseau, à 75 km/h de moyenne. */
export function itineraireEstime(a: Point, b: Point): Itineraire {
  const km = volOiseau(a, b) * 1.3
  return { km, minutes: (km / 75) * 60, estime: true }
}

/** Coût du déplacement : aller-retour en voiture au coût kilométrique des hypothèses. */
export function coutDeplacement(it: Itineraire, h: Pick<Hypotheses, 'cout_km'>) {
  const allerRetour = it.km * 2
  return { allerRetour, cout: Math.round(allerRetour * h.cout_km), minutesAller: it.minutes }
}

export function duree(minutes: number) {
  const m = Math.round(minutes)
  if (m < 60) return `${m} min`
  return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`
}

/** Le lieu d'une annonce tel que relevé (« Lyon 69003 », « 84000 Avignon », « Carpentras »), prêt pour le géocodage. */
export function nettoyerLieu(ville: string | null | undefined) {
  const v = (ville ?? '').replace(/\s+/g, ' ').trim()
  if (!v) return null
  const cp = v.match(/\b(\d{5})\b/)?.[1] ?? null
  const nom = v.replace(/\b\d{5}\b/, '').replace(/[,()]/g, ' ').replace(/\s+/g, ' ').trim()
  return { nom: nom || null, cp, requete: [nom, cp].filter(Boolean).join(' ') }
}
