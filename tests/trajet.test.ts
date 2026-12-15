import { describe, expect, it } from 'vitest'
import { coutDeplacement, duree, itineraireEstime, nettoyerLieu, volOiseau } from '@shared/trajet'

const avignon = { lat: 43.9493, lon: 4.8055 }
const lyon = { lat: 45.764, lon: 4.8357 }
describe('déplacement', () => {
  it('distance à vol d’oiseau Avignon-Lyon ≈ 202 km', () => expect(Math.round(volOiseau(avignon, lyon))).toBeGreaterThan(195))
  it('coût aller-retour', () => {
    const c = coutDeplacement({ km: 230, minutes: 140, estime: false }, { cout_km: 0.3 })
    expect(c.allerRetour).toBe(460)
    expect(c.cout).toBe(138)
  })
  it('estimation sans itinéraire', () => expect(itineraireEstime(avignon, lyon).km).toBeGreaterThan(250))
  it('durée lisible', () => { expect(duree(45)).toBe('45 min'); expect(duree(125)).toBe('2 h 05') })
  it('lieu relevé', () => {
    expect(nettoyerLieu('Lyon 69003')).toEqual({ nom: 'Lyon', cp: '69003', requete: 'Lyon 69003' })
    expect(nettoyerLieu('84200 Carpentras')?.cp).toBe('84200')
    expect(nettoyerLieu('  ')).toBeNull()
  })
})
