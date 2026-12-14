import { describe, expect, it } from 'vitest'
import { calculerAlertes } from '@shared/alertes'
import { analyserAnnonce } from '@shared/calculs'
import { MODELES_INITIAUX } from '@shared/donnees-initiales'
import { HYPOTHESES_DEFAUT, type Annonce, type Modele, type Moto } from '@shared/types'

const modeles: Modele[] = MODELES_INITIAUX.map((m) => ({ ...m, suivi: true, cote_relevee: null, maj_le: null, maj_par: null }))
const mt07 = modeles.find((m) => m.id === 'mt07')!
const maintenant = new Date('2026-12-14T12:00:00Z').getTime()
const annonce = (x: Partial<Annonce>): Annonce => ({ id: 'a', modele_id: 'mt07', titre: 'MT-07', site: null, url: null, prix: 5000, annee: 2019, km: 20000, ville: null, statut: 'en_vente', premiere_vue: '2026-12-10', derniere_verif: '2026-12-10', fin_le: null, notes: null, ajoutee_par: null, cree_le: '2026-12-10T10:00:00Z', maj_le: '2026-12-10T10:00:00Z', ...x })
const moto = (x: Partial<Moto>): Moto => ({ id: 'm', modele_id: 'mt07', nom: null, annee: 2019, km: 20000, statut: 'En vente', prix_achat: 4500, frais: 300, prix_vente: null, date_achat: null, date_vente: null, url: null, annonce_id: null, notes: null, responsable: null, cree_le: '2026-10-01T10:00:00Z', maj_le: '2026-10-01T10:00:00Z', maj_par: null, ...x })
const base = { annonces: [] as Annonce[], prix: [], motos: [] as Moto[], modeles, hypotheses: HYPOTHESES_DEFAUT, maintenant }

describe('alertes', () => {
  it('signale une bonne affaire, pas une annonce trop chère ni une annonce retirée', () => {
    const r = analyserAnnonce(mt07, HYPOTHESES_DEFAUT, { prix: 3000, annee: 2019, km: 20000 })
    expect(r.verdict).toBe('bonne')
    const a = calculerAlertes({ ...base, annonces: [annonce({ id: 'ok', prix: 3000 }), annonce({ id: 'chere', prix: 20000 }), annonce({ id: 'retiree', prix: 3000, statut: 'retiree' })] })
    expect(a.filter((x) => x.type === 'affaire').map((x) => x.lien)).toEqual(['/annonces?id=ok'])
  })
  it('signale une baisse de prix, pas une hausse', () => {
    const prix = [
      { id: 1, annonce_id: 'b', prix: 6000, releve_le: '2026-12-01', par: null },
      { id: 2, annonce_id: 'b', prix: 5600, releve_le: '2026-12-08', par: null },
      { id: 3, annonce_id: 'h', prix: 5000, releve_le: '2026-12-01', par: null },
      { id: 4, annonce_id: 'h', prix: 5200, releve_le: '2026-12-08', par: null }
    ]
    const a = calculerAlertes({ ...base, annonces: [annonce({ id: 'b', prix: 5600 }), annonce({ id: 'h', prix: 5200 })], prix }).filter((x) => x.type === 'baisse')
    expect(a).toHaveLength(1)
    expect(a[0].id).toBe('baisse:b:2')
    expect(a[0].detail).toContain('400')
  })
  it('signale une moto qui traîne, avec un nouveau palier si elle traîne encore', () => {
    const a = calculerAlertes({ ...base, motos: [moto({ id: 'v' }), moto({ id: 'recente', maj_le: '2026-12-10T10:00:00Z' }), moto({ id: 'vendue', statut: 'Vendue' })] })
    expect(a.map((x) => x.id)).toEqual(['moto:v:En vente:2'])
    expect(a[0].titre).toContain('74 jours')
  })
})
