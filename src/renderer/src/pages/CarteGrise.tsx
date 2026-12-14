import { useMemo, useState } from 'react'
import { OptionsModeles } from '../components/FicheVehicule'
import { avecCatalogue } from '@shared/catalogue'
import { ReceiptEuro } from 'lucide-react'
import { carteGrise, cvDepuisCc, cvDuModele, type TypeDeuxRoues } from '@shared/calculs'
import { REGIONS } from '@shared/donnees-initiales'
import { euros } from '@shared/format'
import { Carte, Case, EnTetePage, Selection, cx } from '../components/ui'
import { ChampNombre, Ligne } from '../components/communs'
import { useEquipe } from '../lib/equipe'

export function PageCarteGrise() {
  const { modeles, hypotheses } = useEquipe()
  const [modeleId, setModeleId] = useState('')
  const [type, setType] = useState<TypeDeuxRoues>('moto')
  const [cc, setCc] = useState<number | null>(null)
  const [cvSaisi, setCvSaisi] = useState<number | null>(null)
  const [region, setRegion] = useState(hypotheses.region)
  const [pro, setPro] = useState(false)
  const cv = cvSaisi || cvDepuisCc(cc)
  const r = carteGrise({ cv, region, type, pro })
  const regions = useMemo(() => REGIONS.map((x, i) => ({ nom: x.nom, i, total: carteGrise({ cv, region: i, type }).total })).sort((a, b) => a.total - b.total), [cv, type])
  const max = Math.max(...regions.map((x) => x.total)) || 1
  const deux = (n: number) => euros(n, 2)
  return (
    <>
      <EnTetePage titre="Carte grise" sousTitre="Coût d’un changement de titulaire pour un deux-roues d’occasion, barème 2026." />
      <div className="grid grid-cols-1 gap-5 p-8 xl:grid-cols-2">
        <div className="space-y-5">
          <Carte titre="La moto" icone={ReceiptEuro}>
            <div className="grid grid-cols-2 gap-3">
              <Selection libelle="Modèle (facultatif)" value={modeleId} onChange={(e) => { const m = avecCatalogue(modeles).find((x) => x.id === e.target.value); setModeleId(e.target.value); if (m) { setCc(m.cc); setCvSaisi(cvDuModele(m) || null) } }}>
                <option value="">Saisie libre</option>
                <OptionsModeles modeles={avecCatalogue(modeles)} />
              </Selection>
              <Selection libelle="Type" value={type} onChange={(e) => setType(e.target.value as TypeDeuxRoues)}>
                <option value="moto">Moto ou scooter thermique</option>
                <option value="cyclo">Cyclomoteur 50 cm³</option>
                <option value="elec">Électrique</option>
              </Selection>
              <ChampNombre libelle="Cylindrée" unite="cm³" valeur={cc} onChange={(v) => { setCc(v); setCvSaisi(null) }} />
              <ChampNombre libelle="Chevaux fiscaux, case P.6" valeur={cvSaisi} onChange={setCvSaisi} placeholder={cc ? String(cvDepuisCc(cc)) : ''} />
              <Selection libelle="Région du nouveau titulaire" value={region} onChange={(e) => setRegion(Number(e.target.value))} className="col-span-2">
                {REGIONS.map((x, i) => <option key={x.nom} value={i}>{x.nom} · {String(x.tarif).replace('.', ',')} €/CV</option>)}
              </Selection>
            </div>
            <div className="mt-4"><Case libelle="Achat par un professionnel avec W garage (déclaration d’achat, pas de carte grise à refaire)" checked={pro} onChange={setPro} /></div>
            <p className="mt-3 text-[12px] leading-relaxed text-texte-3">Sans la carte grise, les CV sont déduits de la cylindrée : 1 CV jusqu’à 125 cm³, 2 jusqu’à 175, 3 jusqu’à 250, 4 jusqu’à 350, 5 jusqu’à 500, puis 1 CV par tranche de 125 cm³.</p>
          </Carte>
          <p className="text-[12px] leading-relaxed text-texte-3">Règles : taxe régionale à demi-tarif pour les deux-roues et trois-roues motorisés (CIBS, art. L421-30 et suivants), sans cumul avec la réduction des plus de 10 ans ; taxe de gestion 11 € ; somme arrondie à l’euro ; redevance d’acheminement 2,76 €. Cyclomoteurs et électriques exonérés de taxe régionale. Tarifs régionaux 2026, à mettre à jour chaque 1er janvier.</p>
        </div>
        <div className="space-y-5">
          <section className="rounded-carte border border-ligne bg-surface p-6 shadow-carte">
            <p className="text-[12.5px] font-medium text-texte-3">{pro ? 'Professionnel' : type === 'moto' ? `${cv || '?'} CV fiscaux · ${REGIONS[region].nom}` : type === 'cyclo' ? 'Cyclomoteur' : 'Deux-roues électrique'}</p>
            <p className="mt-1 text-[34px] font-semibold tracking-tight tabular-nums">{deux(r.total)}</p>
            {pro ? <p className="mt-2 text-[13px] text-texte-2">Avec une déclaration d’achat et le certificat W garage, la carte grise n’est pas refaite au nom du négociant.</p> : (
              <div className="mt-3">
                <Ligne libelle={`Taxe régionale (Y.1) : ${cv} CV × ${String(r.tarif).replace('.', ',')} € × 50 %`} valeur={deux(r.y1)} />
                <Ligne libelle="Taxe de gestion (Y.4)" valeur={deux(11)} />
                <Ligne libelle="Sous-total arrondi à l’euro" valeur={deux(r.arrondi)} />
                <Ligne libelle="Redevance d’acheminement (Y.5)" valeur={deux(2.76)} />
              </div>
            )}
            {type === 'moto' && !cvSaisi && !pro && <p className="mt-3 text-[12px] text-alerte">CV déduits de la cylindrée : vérifiez la case P.6 de la carte grise.</p>}
          </section>
          {!pro && (
            <Carte titre="Selon la région">
              <div className="space-y-1.5">
                {regions.map((x) => (
                  <div key={x.nom} className={cx('grid grid-cols-[180px_1fr_80px] items-center gap-3 text-[12.5px]', x.i === region && 'font-semibold')}>
                    <span className="truncate">{x.nom}</span>
                    <span className="h-2 overflow-hidden rounded-full bg-surface-2"><i className="block h-full rounded-full" style={{ width: `${(x.total / max) * 100}%`, background: x.i === region ? 'var(--accent)' : 'color-mix(in srgb, var(--accent) 35%, transparent)' }} /></span>
                    <span className="text-right tabular-nums">{deux(x.total)}</span>
                  </div>
                ))}
              </div>
            </Carte>
          )}
        </div>
      </div>
    </>
  )
}
