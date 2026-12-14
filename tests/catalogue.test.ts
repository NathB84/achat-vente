import { describe, expect, it } from 'vitest'
import { CATALOGUE, complementDe, termesDe } from '@shared/catalogue'
import { modeleDepuisTitre } from '@shared/calculs'
import type { Modele } from '@shared/types'

const tous = CATALOGUE.map((m) => ({ ...m, suivi: true, cote_relevee: null, maj_le: null, maj_par: null })) as Modele[]
const id = (titre: string) => modeleDepuisTitre(tous, titre)?.id ?? null

describe('catalogue', () => {
  it('compte une centaine de modèles, sans doublon, tous complets', () => {
    expect(CATALOGUE.length).toBeGreaterThanOrEqual(95)
    expect(new Set(CATALOGUE.map((m) => m.id)).size).toBe(CATALOGUE.length)
    for (const m of CATALOGUE) {
      const c = complementDe(m.id)
      expect(c?.points_forts.length, m.id).toBeGreaterThan(0)
      expect(c?.options.length, m.id).toBeGreaterThan(0)
      expect(m.risques.length, m.id).toBeGreaterThan(0)
      expect(m.prix_min, m.id).toBeLessThan(m.prix_max)
      expect(m.cc, m.id).toBeGreaterThan(0)
    }
  })
  it('reconnaît le modèle d’après des titres Leboncoin réels', () => {
    expect(id('Yamaha MT07 ABS 2019 A2')).toBe('mt07')
    expect(id('Yamaha MT-07 Tracer 2018')).toBe('tracer7')
    expect(id('Kawasaki Z900 RS Cafe')).toBe('z900rs')
    expect(id('Kawasaki Z900 performance')).toBe('z900')
    expect(id('BMW R1200GS LC 2015')).toBe('gs')
    expect(id('BMW R 1250 GS Adventure')).toBe('gsa')
    expect(id('Honda Hornet 600 2008')).toBe('hornet600')
    expect(id('Honda CB750 Hornet 2023')).toBe('hornet')
    expect(id('Yamaha YZF R125 2019')).toBe('r125')
    expect(id('Yamaha R1 2016')).toBe('r1')
    expect(id('Honda CBR 1000 RR Fireblade')).toBe('fireblade')
    expect(id('Ducati Monster 821 Stealth')).toBe('monster')
    expect(id('Yamaha MT-07 Monster Energy')).toBe('mt07')
    expect(id('Yamaha T-Max 530 DX')).toBe('tmax')
    expect(id('Honda X-ADV 750 DCT')).toBe('xadv')
    expect(id('Suzuki GSX-S 1000 F')).toBe('gsxs1000')
    expect(id('Honda CBR500R 2020')).toBe('cbr500')
    expect(id('Honda CB500X 2019')).toBe('cb500')
    expect(id('Harley Davidson Sportster Iron 883')).toBe('sportster')
    expect(id('Piaggio MP3 500 LT Sport')).toBe('mp3')
    expect(id('Vélo électrique')).toBeNull()
  })
  it('chaque modèle a au moins un terme de recherche', () => {
    for (const m of CATALOGUE) expect(termesDe(m).filter(Boolean).length, m.id).toBeGreaterThan(0)
  })
})
