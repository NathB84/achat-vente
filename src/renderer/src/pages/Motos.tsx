import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Bike, ChevronRight, Plus } from 'lucide-react'
import { margeMoto } from '@shared/calculs'
import { euros, km } from '@shared/format'
import { COULEURS_STATUT_MOTO, STATUTS_MOTO, type Moto, type StatutMoto } from '@shared/types'
import { Bouton, Chargement, EnTetePage, MessageErreur, Segments, cx } from '../components/ui'
import { Avatar, Chiffre, LienExterne } from '../components/communs'
import { FormulaireMoto, type BrouillonMoto } from '../components/FormulaireMoto'
import { changerStatutMoto, listerMotos } from '../lib/base'
import { useDonnees } from '../lib/donnees'
import { useEquipe } from '../lib/equipe'
import { useToast } from '../lib/toast'

const COLONNES: StatutMoto[] = ['Repérée', 'Achetée', 'En vente', 'Vendue']
const SUIVANT: Partial<Record<StatutMoto, StatutMoto>> = { Repérée: 'Achetée', Achetée: 'En vente', 'En vente': 'Vendue' }

export function PageMotos() {
  const [params, setParams] = useSearchParams()
  const { modele, nomDe, hypotheses } = useEquipe()
  const { afficher } = useToast()
  const motos = useDonnees(listerMotos, ['motos'])
  const [edition, setEdition] = useState<BrouillonMoto | null>(null)
  const [vue, setVue] = useState<'tableau' | 'abandonnees'>('tableau')

  useEffect(() => {
    const id = params.get('id')
    if (id && motos.donnees) {
      const m = motos.donnees.find((x) => x.id === id)
      if (m) setEdition(m)
      setParams({}, { replace: true })
    }
  }, [params, motos.donnees, setParams])

  const c = useMemo(() => {
    const l = motos.donnees ?? []
    const vendues = l.filter((x) => x.statut === 'Vendue')
    const detenues = l.filter((x) => x.statut === 'Achetée' || x.statut === 'En vente')
    const engage = detenues.reduce((s, x) => s + (x.prix_achat || 0) + (x.frais || 0), 0)
    const jours = vendues.filter((x) => x.date_achat && x.date_vente).map((x) => (new Date(x.date_vente!).getTime() - new Date(x.date_achat!).getTime()) / 86400_000)
    return { marge: vendues.reduce((s, x) => s + margeMoto(x), 0), engage, libre: hypotheses.budget - engage, vendues: vendues.length, jours: jours.length ? Math.round(jours.reduce((s, x) => s + x, 0) / jours.length) : null }
  }, [motos.donnees, hypotheses.budget])

  const avancer = async (m: Moto, s: StatutMoto) => {
    try {
      await changerStatutMoto(m, s)
      afficher('succes', `${m.nom || modele(m.modele_id)?.nom || 'Moto'} : ${s}`)
    } catch (e) {
      afficher('erreur', (e as Error).message)
    }
  }
  const nom = (m: Moto) => m.nom || modele(m.modele_id)?.nom || 'Moto'
  const CarteMoto = ({ m }: { m: Moto }) => {
    const marge = margeMoto(m)
    return (
      <div onClick={() => setEdition(m)} className="anim-apparition cursor-pointer rounded-2xl border border-ligne bg-surface p-3.5 shadow-carte transition-shadow hover:shadow-flottant">
        <div className="flex items-start gap-2">
          <p className="min-w-0 flex-1 text-[13.5px] leading-snug font-semibold">{nom(m)}</p>
          <Avatar email={m.responsable} nom={nomDe(m.responsable)} taille={20} />
        </div>
        <p className="mt-0.5 text-[12px] text-texte-3">{[m.nom && modele(m.modele_id)?.nom, m.annee, m.km ? km(m.km) : null].filter(Boolean).join(' · ') || ' '}</p>
        <div className="mt-2.5 flex items-end justify-between text-[12px]">
          <span className="text-texte-2">{m.prix_achat ? `Achat ${euros(m.prix_achat)}` : 'Prix ?'}</span>
          {m.prix_vente ? <span className={cx('font-semibold tabular-nums', marge >= 0 ? 'text-succes' : 'text-danger')}>{marge >= 0 ? '+' : ''}{euros(marge)}{m.statut !== 'Vendue' && <span className="font-normal text-texte-3"> est.</span>}</span> : null}
        </div>
        <div className="mt-2.5 flex items-center justify-between">
          <LienExterne url={m.url} className="text-[12px]">Annonce</LienExterne>
          {SUIVANT[m.statut] && (
            <button onClick={(e) => { e.stopPropagation(); void avancer(m, SUIVANT[m.statut]!) }} className="ml-auto inline-flex items-center gap-0.5 rounded-full bg-surface-2 px-2.5 py-1 text-[11.5px] font-medium text-texte-2 hover:text-texte">
              {SUIVANT[m.statut]} <ChevronRight size={12} />
            </button>
          )}
        </div>
      </div>
    )
  }

  const liste = motos.donnees ?? []
  return (
    <>
      <EnTetePage
        titre="Nos motos"
        sousTitre="De l’annonce repérée à la revente, pour toute l’équipe."
        actions={<><Segments valeur={vue} onChange={setVue} options={[{ id: 'tableau', libelle: 'En cours' }, { id: 'abandonnees', libelle: `Abandonnées (${liste.filter((x) => x.statut === 'Abandonnée').length})` }]} /><Bouton variante="principal" icone={Plus} onClick={() => setEdition({ statut: 'Repérée' })}>Nouvelle moto</Bouton></>}
      />
      <div className="space-y-5 p-8">
        <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
          <Chiffre libelle="Marge réalisée" valeur={euros(c.marge)} couleur={c.marge >= 0 ? 'var(--succes)' : 'var(--danger)'} detail={`${c.vendues} vendue${c.vendues > 1 ? 's' : ''}`} />
          <Chiffre libelle="Capital immobilisé" valeur={euros(c.engage)} />
          <Chiffre libelle="Trésorerie disponible" valeur={euros(c.libre)} couleur={c.libre < 0 ? 'var(--danger)' : undefined} detail={`budget ${euros(hypotheses.budget)}`} />
          <Chiffre libelle="Détention moyenne" valeur={c.jours !== null ? `${c.jours} jours` : '–'} detail="de l’achat à la vente" />
        </div>
        {motos.erreur ? <MessageErreur message={motos.erreur} onReessayer={motos.recharger} /> : !motos.donnees ? <Chargement /> : vue === 'abandonnees' ? (
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">{liste.filter((x) => x.statut === 'Abandonnée').map((m) => <CarteMoto key={m.id} m={m} />)}</div>
        ) : (
          <div className="grid grid-cols-4 gap-4">
            {COLONNES.map((s) => {
              const l = liste.filter((x) => x.statut === s)
              return (
                <div key={s} className="min-w-0 rounded-[20px] bg-surface-2/50 p-2.5">
                  <p className="mb-2.5 flex items-center gap-2 px-1.5 text-[12.5px] font-semibold"><i className="size-2 rounded-full" style={{ background: COULEURS_STATUT_MOTO[s] }} />{s}<span className="font-normal text-texte-3">{l.length}</span></p>
                  <div className="space-y-2.5">
                    {l.map((m) => <CarteMoto key={m.id} m={m} />)}
                    {l.length === 0 && <p className="px-1.5 py-4 text-center text-[12px] text-texte-3">{s === 'Repérée' ? 'Ajoutez une moto depuis l’analyse d’une annonce.' : 'Aucune'}</p>}
                  </div>
                </div>
              )
            })}
          </div>
        )}
        {liste.length === 0 && motos.donnees && <p className="flex items-center gap-2 text-[12.5px] text-texte-3"><Bike size={14} /> Vos motos de la version 1 peuvent être reprises dans Réglages › Reprise de la version 1.</p>}
        <p className="text-[12px] text-texte-3">Statuts possibles : {STATUTS_MOTO.join(', ')}. La date d’achat ou de vente se remplit toute seule au changement de statut.</p>
      </div>
      <FormulaireMoto moto={edition} onFermer={() => setEdition(null)} />
    </>
  )
}
