import { describe, expect, it } from 'vitest'
import { analyserAnnonce, carteGrise, cote, cvDepuisCc, modeleDepuisTitre, potentiel, statistiquesPrix, urlLeboncoin, validerAnnonceLue, filtresPourModele } from '@shared/calculs'
import { MODELES_INITIAUX } from '@shared/donnees-initiales'
import { HYPOTHESES_DEFAUT, type Modele } from '@shared/types'

const modeles: Modele[] = MODELES_INITIAUX.map((m) => ({ ...m, suivi: true, cote_relevee: null, maj_le: null, maj_par: null }))
const mt07 = modeles.find((m) => m.id === 'mt07')!

describe('carte grise', () => {
  it('barème CV par cylindrée', () => {
    expect([0, 125, 126, 175, 250, 350, 500, 501, 625, 689, 948, 1254].map(cvDepuisCc)).toEqual([0, 1, 2, 2, 3, 4, 5, 6, 6, 7, 9, 12])
  })
  it('moto 7 CV en Île-de-France : 7 × 68,95 × 0,5 + 11, arrondi, + 2,76', () => {
    const r = carteGrise({ cv: 7, region: 7 })
    expect(r.arrondi).toBe(Math.round(7 * 68.95 * 0.5 + 11))
    expect(r.total).toBeCloseTo(r.arrondi + 2.76, 2)
  })
  it('professionnel avec W garage : 0 €', () => expect(carteGrise({ cv: 7, region: 0, pro: true }).total).toBe(0))
  it('électrique : seulement gestion + acheminement', () => expect(carteGrise({ cv: 3, region: 0, type: 'elec' }).total).toBeCloseTo(13.76, 2))
})

describe('cote et marge', () => {
  it('cote bornée entre prix bas et haut selon l’année', () => {
    expect(cote(mt07, mt07.annee_min, null, 2026)).toBe(mt07.prix_min)
    expect(cote(mt07, mt07.annee_max, null, 2026)).toBe(mt07.prix_max)
  })
  it('la cote relevée recale la fourchette', () => {
    const milieu = (mt07.prix_min + mt07.prix_max) / 2
    expect(cote({ ...mt07, cote_relevee: milieu * 1.1 }, 2020, null, 2026)).toBeCloseTo(cote(mt07, 2020, null, 2026) * 1.1, 6)
  })
  it('analyse : bonne affaire quand le prix est bas', () => {
    const a = analyserAnnonce(mt07, HYPOTHESES_DEFAUT, { prix: 3500, annee: 2020, km: 20000 }, 2026)
    expect(a.verdict).toBe('bonne')
    expect(a.achat).toBe(Math.round((3500 * 0.92) / 50) * 50)
    expect(a.marge).toBeCloseTo(a.revente - a.achat - a.couts, 6)
  })
  it('analyse : trop chère au-dessus de la cote', () => {
    expect(analyserAnnonce(mt07, HYPOTHESES_DEFAUT, { prix: 9000, annee: 2020, km: 20000 }, 2026).verdict).toBe('chere')
  })
  it('potentiel positif pour la MT-07 avec les hypothèses par défaut', () => expect(potentiel(mt07, HYPOTHESES_DEFAUT, 2026).marge).toBeGreaterThan(0))
})

describe('annonces', () => {
  it('rattache un titre au bon modèle', () => {
    expect(modeleDepuisTitre(modeles, 'Yamaha MT-07 ABS 2019 A2')?.id).toBe('mt07')
    expect(modeleDepuisTitre(modeles, 'Kawasaki Z900 performance')?.id).toBe('z900')
    expect(modeleDepuisTitre(modeles, 'Vélo électrique')).toBeNull()
  })
  it('écarte les valeurs invraisemblables', () => {
    expect(validerAnnonceLue({ prix: 5, annee: 2019, km: 10000 }).manque).toEqual(['prix'])
    expect(validerAnnonceLue({ prix: 5200, annee: 2019, km: 18000 }).manque).toEqual([])
  })
  it('statistiques de prix', () => {
    const s = statistiquesPrix([5000, 6000, 4000, 7000])!
    expect(s.mediane).toBe(5500)
    expect(s.min).toBe(4000)
  })
  it('URL Leboncoin vérifiée (catégorie motos, titre seulement, tri récent)', () => {
    const u = new URL(urlLeboncoin(filtresPourModele(mt07, HYPOTHESES_DEFAUT, '', 2026)))
    expect(u.searchParams.get('category')).toBe('3')
    expect(u.searchParams.get('search_in')).toBe('subject')
    expect(u.searchParams.get('mileage')).toBe('min-40000')
    expect(u.searchParams.get('sort')).toBe('time')
  })
})

import { plusRecente } from '../src/main/mises-a-jour'
describe('mises à jour', () => {
  it('compare les versions', () => {
    expect(plusRecente('2.10.0', '2.9.3')).toBe(true)
    expect(plusRecente('2.0.0', '2.0.0')).toBe(false)
    expect(plusRecente('1.9.9', '2.0.0')).toBe(false)
  })
})
