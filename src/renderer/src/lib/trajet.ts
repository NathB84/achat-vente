// Localisation des annonces et itinéraire routier, par les services gratuits de l'IGN (Géoplateforme).
// Résultats gardés sur cet ordinateur : un même lieu n'est demandé qu'une fois.
import { useEffect, useState } from 'react'
import { coutDeplacement, itineraireEstime, nettoyerLieu, type Itineraire, type Point } from '@shared/trajet'
import type { Hypotheses } from '@shared/types'

const GEOPF = 'https://data.geopf.fr'
const cache = <T,>(cle: string): T | undefined => {
  const v = localStorage.getItem(cle)
  return v === null ? undefined : (JSON.parse(v) as T)
}
const garder = (cle: string, v: unknown) => localStorage.setItem(cle, JSON.stringify(v))

// Une requête à la fois : la liste d'annonces peut en demander beaucoup d'un coup.
let file: Promise<unknown> = Promise.resolve()
function enFile<T>(f: () => Promise<T>): Promise<T> {
  const p = file.then(f, f)
  file = p.catch(() => undefined)
  return p
}

export async function geocoder(lieu: string): Promise<Point | null> {
  const l = nettoyerLieu(lieu)
  if (!l) return null
  const cle = `av-geo:${l.requete.toLowerCase()}`
  const connu = cache<Point | null>(cle)
  if (connu !== undefined) return connu
  return enFile(async () => {
    const u = new URL(`${GEOPF}/geocodage/search`)
    u.searchParams.set('q', l.nom ?? l.cp ?? l.requete)
    u.searchParams.set('index', 'address')
    u.searchParams.set('type', 'municipality')
    if (l.cp) u.searchParams.set('postcode', l.cp)
    u.searchParams.set('limit', '1')
    const r = await fetch(u)
    if (!r.ok) throw new Error(`Géocodage impossible (${r.status})`)
    const j = (await r.json()) as { features?: { geometry?: { coordinates?: [number, number] } }[] }
    const c = j.features?.[0]?.geometry?.coordinates
    const p = c ? { lon: c[0], lat: c[1] } : null
    garder(cle, p)
    return p
  })
}

export async function itineraire(a: Point, b: Point): Promise<Itineraire> {
  const cle = `av-route:${a.lat.toFixed(3)},${a.lon.toFixed(3)}>${b.lat.toFixed(3)},${b.lon.toFixed(3)}`
  const connu = cache<Itineraire>(cle)
  if (connu) return connu
  return enFile(async () => {
    try {
      const u = new URL(`${GEOPF}/navigation/itineraire`)
      u.searchParams.set('resource', 'bdtopo-osrm')
      u.searchParams.set('profile', 'car')
      u.searchParams.set('optimization', 'fastest')
      u.searchParams.set('start', `${a.lon},${a.lat}`)
      u.searchParams.set('end', `${b.lon},${b.lat}`)
      u.searchParams.set('distanceUnit', 'kilometer')
      u.searchParams.set('timeUnit', 'minute')
      u.searchParams.set('getSteps', 'false')
      u.searchParams.set('getBbox', 'false')
      const r = await fetch(u)
      if (!r.ok) throw new Error(String(r.status))
      const j = (await r.json()) as { distance?: number | string; duration?: number | string }
      const km = Number(j.distance)
      const minutes = Number(j.duration)
      if (!Number.isFinite(km) || !Number.isFinite(minutes) || km <= 0) throw new Error('réponse inattendue')
      const it = { km, minutes, estime: false }
      garder(cle, it)
      return it
    } catch {
      return itineraireEstime(a, b) // pas gardé : on retentera l'itinéraire routier la prochaine fois
    }
  })
}

export type Deplacement = ReturnType<typeof coutDeplacement> & { km: number; estime: boolean }

/** Déplacement depuis le point de départ de l'équipe jusqu'au lieu d'une annonce. */
export function useDeplacement(lieu: string | null | undefined, h: Hypotheses) {
  const [etat, setEtat] = useState<{ d: Deplacement | null; chargement: boolean; introuvable: boolean }>({ d: null, chargement: false, introuvable: false })
  useEffect(() => {
    let annule = false
    if (!lieu?.trim()) return setEtat({ d: null, chargement: false, introuvable: false })
    setEtat((e) => ({ ...e, chargement: true }))
    void (async () => {
      try {
        const p = await geocoder(lieu)
        if (annule) return
        if (!p) return setEtat({ d: null, chargement: false, introuvable: true })
        const it = await itineraire({ lat: h.depart_lat, lon: h.depart_lon }, p)
        if (!annule) setEtat({ d: { ...coutDeplacement(it, h), km: it.km, estime: it.estime }, chargement: false, introuvable: false })
      } catch {
        if (!annule) setEtat({ d: null, chargement: false, introuvable: true })
      }
    })()
    return () => {
      annule = true
    }
  }, [lieu, h.depart_lat, h.depart_lon, h.cout_km]) // eslint-disable-line react-hooks/exhaustive-deps
  return etat
}
