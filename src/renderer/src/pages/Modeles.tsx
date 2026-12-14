import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Plus, Star } from 'lucide-react'
import { potentiel } from '@shared/calculs'
import { euros } from '@shared/format'
import type { Modele } from '@shared/types'
import { Bouton, EnTetePage, Pastille, Segments, cx } from '../components/ui'
import { Liquidite } from '../components/communs'
import { FormulaireModele } from '../components/FormulaireModele'
import { enregistrerModele, listerAnnonces } from '../lib/base'
import { useDonnees } from '../lib/donnees'
import { useEquipe } from '../lib/equipe'

type Cle = 'nom' | 'marge' | 'achat' | 'cote' | 'annonces' | 'liquidite'

export function PageModeles() {
  const naviguer = useNavigate()
  const [params, setParams] = useSearchParams()
  const { modeles, hypotheses, rechargerModeles } = useEquipe()
  const annonces = useDonnees(listerAnnonces, ['annonces'])
  const [filtre, setFiltre] = useState<'suivis' | 'tous'>('suivis')
  const [marque, setMarque] = useState('')
  const [tri, setTri] = useState<{ cle: Cle; sens: 1 | -1 }>({ cle: 'marge', sens: -1 })
  const [edition, setEdition] = useState<Partial<Modele> | null>(null)
  useEffect(() => {
    if (params.get('nouveau')) {
      setEdition({})
      setParams({}, { replace: true })
    }
  }, [params, setParams])

  const nb = useMemo(() => {
    const t = new Map<string, number>()
    for (const a of annonces.donnees ?? []) if (a.modele_id) t.set(a.modele_id, (t.get(a.modele_id) ?? 0) + 1)
    return t
  }, [annonces.donnees])
  const lignes = useMemo(
    () =>
      modeles
        .filter((m) => (filtre === 'tous' || m.suivi) && (!marque || m.marque === marque))
        .map((m) => {
          const p = potentiel(m, hypotheses)
          return { m, p, v: { nom: m.nom, marge: p.marge, achat: p.achat, cote: p.cote, annonces: nb.get(m.id) ?? 0, liquidite: m.liquidite } }
        })
        .sort((a, b) => (typeof a.v[tri.cle] === 'string' ? String(a.v[tri.cle]).localeCompare(String(b.v[tri.cle]), 'fr') : Number(a.v[tri.cle]) - Number(b.v[tri.cle])) * tri.sens),
    [modeles, filtre, marque, hypotheses, nb, tri]
  )
  const marques = [...new Set(modeles.map((m) => m.marque))].sort((a, b) => a.localeCompare(b, 'fr'))
  const Th = ({ cle, children, droite }: { cle: Cle; children: string; droite?: boolean }) => (
    <th className={cx('px-3 py-2 font-medium', droite && 'text-right')}>
      <button onClick={() => setTri((t) => ({ cle, sens: t.cle === cle ? (t.sens === 1 ? -1 : 1) : cle === 'nom' ? 1 : -1 }))} className={cx('inline-flex items-center gap-1', tri.cle === cle && 'text-texte')}>{children}{tri.cle === cle && <span>{tri.sens === 1 ? '↑' : '↓'}</span>}</button>
    </th>
  )
  return (
    <>
      <EnTetePage titre="Modèles" sousTitre="Fiches communes à l’équipe : cotes, risques, points de contrôle." actions={<Bouton variante="principal" icone={Plus} onClick={() => setEdition({})}>Nouveau modèle</Bouton>} />
      <div className="space-y-4 p-8">
        <div className="flex flex-wrap items-center gap-3">
          <Segments valeur={filtre} onChange={setFiltre} options={[{ id: 'suivis', libelle: 'Suivis' }, { id: 'tous', libelle: 'Tous' }]} />
          <div className="flex flex-wrap gap-1.5">
            <Pastille actif={!marque} onClick={() => setMarque('')}>Toutes marques</Pastille>
            {marques.map((x) => <Pastille key={x} actif={marque === x} onClick={() => setMarque(x)}>{x}</Pastille>)}
          </div>
        </div>
        <section className="overflow-hidden rounded-carte border border-ligne bg-surface shadow-carte">
          <table className="w-full text-[13px]">
            <thead className="border-b border-ligne bg-surface-2/50 text-left text-[12px] text-texte-3">
              <tr>
                <th className="w-8" />
                <Th cle="nom">Modèle</Th>
                <th className="px-3 py-2 font-medium">Catégorie</th>
                <Th cle="liquidite">Revente</Th>
                <Th cle="cote" droite>Cote</Th>
                <Th cle="achat" droite>Acheter jusqu’à</Th>
                <Th cle="marge" droite>Marge potentielle</Th>
                <Th cle="annonces" droite>Annonces</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ligne">
              {lignes.map(({ m, p, v }) => (
                <tr key={m.id} className="cursor-pointer hover:bg-surface-2/60" onClick={() => naviguer(`/modeles/${m.id}`)}>
                  <td className="pl-3">
                    <button aria-label={m.suivi ? 'Ne plus suivre' : 'Suivre'} onClick={(e) => { e.stopPropagation(); void enregistrerModele({ id: m.id, suivi: !m.suivi }).then(rechargerModeles) }}>
                      <Star size={15} className={m.suivi ? 'fill-[#ff9f0a] text-[#ff9f0a]' : 'text-texte-3'} />
                    </button>
                  </td>
                  <td className="px-3 py-2.5"><span className="font-medium">{m.nom}</span>{m.a2 && <span className="ml-2 text-[11px] font-semibold text-succes">A2</span>}<p className="text-[12px] text-texte-3">{m.annees}{m.cc ? ` · ${m.cc} cm³` : ''}</p></td>
                  <td className="px-3 py-2.5 text-texte-2">{m.segment}</td>
                  <td className="px-3 py-2.5"><Liquidite n={m.liquidite} /></td>
                  <td className="px-3 py-2.5 text-right tabular-nums">{euros(p.cote)}{m.cote_relevee ? <span className="ml-1 text-[11px] text-accent" title="Cote recalée par l’équipe">●</span> : null}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums">{euros(Math.round(p.achat / 100) * 100)}</td>
                  <td className={cx('px-3 py-2.5 text-right font-semibold tabular-nums', p.marge > 0 ? 'text-succes' : 'text-danger')}>{euros(p.marge)}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums text-texte-2">{v.annonces || '–'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        <p className="text-[12px] text-texte-3">Cote et marge calculées pour une moto de {hypotheses.age_vise} ans et {hypotheses.km_max.toLocaleString('fr-FR')} km au plus, avec les hypothèses de Réglages. Le point bleu signale une cote recalée sur vos relevés.</p>
      </div>
      <FormulaireModele modele={edition} onFermer={() => setEdition(null)} onEnregistre={(id) => naviguer(`/modeles/${id}`)} />
    </>
  )
}
