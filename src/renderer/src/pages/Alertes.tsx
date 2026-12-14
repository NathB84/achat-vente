import { useNavigate } from 'react-router-dom'
import { Bell, CheckCheck, Clock, Sparkles, TrendingDown, type LucideIcon } from 'lucide-react'
import type { Alerte, TypeAlerte } from '@shared/alertes'
import { DELAIS_MOTO } from '@shared/alertes'
import { depuis } from '@shared/format'
import { Bouton, Carte, Chargement, EnTetePage, EtatVide, cx } from '../components/ui'
import { useAlertes } from '../lib/alertes'
import { useEquipe } from '../lib/equipe'

const STYLE: Record<TypeAlerte, { icone: LucideIcon; couleur: string; libelle: string }> = {
  affaire: { icone: Sparkles, couleur: '#34c759', libelle: 'Bonne affaire' },
  baisse: { icone: TrendingDown, couleur: '#0a84ff', libelle: 'Baisse de prix' },
  moto: { icone: Clock, couleur: '#ff9f0a', libelle: 'Moto à suivre' }
}

export function PageAlertes() {
  const { alertes, nonVues, estVue, marquerVue, toutMarquerVu, chargement } = useAlertes()
  const { hypotheses } = useEquipe()
  const vues = alertes.filter((a) => estVue(a.id))
  return (
    <>
      <EnTetePage
        titre="Alertes"
        sousTitre={nonVues.length ? `${nonVues.length} nouvelle${nonVues.length > 1 ? 's' : ''}` : 'Tout est vu'}
        actions={nonVues.length > 0 && <Bouton icone={CheckCheck} onClick={toutMarquerVu}>Tout marquer comme vu</Bouton>}
      />
      <div className="mx-auto max-w-[860px] space-y-5 p-8">
        {chargement ? <Chargement /> : alertes.length === 0 ? (
          <Carte>
            <EtatVide icone={Bell} titre="Aucune alerte" texte="Vous serez prévenus ici, et par une notification, dès qu’une annonce de la base devient une bonne affaire, baisse de prix, ou qu’une de nos motos traîne." />
          </Carte>
        ) : (
          <>
            {nonVues.length > 0 && <Liste titre="Nouvelles" alertes={nonVues} onVue={marquerVue} />}
            {vues.length > 0 && <Liste titre="Déjà vues" alertes={vues} attenuee />}
          </>
        )}
        <p className="px-1 text-[12px] leading-relaxed text-texte-3">
          Bonne affaire : annonce en vente dont la marge estimée atteint {hypotheses.marge_visee} € (Réglages › Hypothèses). Baisse de prix : nouveau prix relevé plus bas que le précédent.
          Motos : repérée depuis {DELAIS_MOTO.Repérée} jours, achetée depuis {DELAIS_MOTO.Achetée} jours sans être en vente, ou en vente depuis {DELAIS_MOTO['En vente']} jours. « Vu » ne concerne que vous : votre associé garde ses propres alertes.
        </p>
      </div>
    </>
  )
}

function Liste({ titre, alertes, onVue, attenuee }: { titre: string; alertes: Alerte[]; onVue?: (id: string) => void; attenuee?: boolean }) {
  const naviguer = useNavigate()
  return (
    <Carte titre={titre} icone={attenuee ? CheckCheck : Bell}>
      <ul className="-mx-2 divide-y divide-ligne">
        {alertes.map((a) => {
          const s = STYLE[a.type]
          return (
            <li key={a.id} className={cx('flex items-center gap-3 rounded-xl px-2 py-2.5', attenuee && 'opacity-60')}>
              <span className="flex size-8 shrink-0 items-center justify-center rounded-[10px] text-white" style={{ background: s.couleur }}><s.icone size={16} /></span>
              <button className="min-w-0 flex-1 text-left" onClick={() => { onVue?.(a.id); naviguer(a.lien) }}>
                <p className="truncate text-[13.5px] font-medium">{a.titre}</p>
                <p className="truncate text-[12px] text-texte-3">{s.libelle} · {a.detail} · {depuis(a.date)}</p>
              </button>
              {onVue && <button className="shrink-0 text-[12.5px] text-accent" onClick={() => onVue(a.id)}>Vu</button>}
            </li>
          )
        })}
      </ul>
    </Carte>
  )
}
