// Fiche automatique d'un modèle : carte grise calculée, points forts, vigilance, contrôles, options recherchées.
import type { ReactNode } from 'react'
import { AlertTriangle, ClipboardCheck, ReceiptEuro, Sparkles, Star } from 'lucide-react'
import { complementDe } from '@shared/catalogue'
import { carteGrise, cvDuModele } from '@shared/calculs'
import { REGIONS } from '@shared/donnees-initiales'
import { euros } from '@shared/format'
import type { Hypotheses, Modele } from '@shared/types'

export function FicheVehicule({ modele: m, hypotheses: h, compact }: { modele: Modele; hypotheses: Hypotheses; compact?: boolean }) {
  const cv = cvDuModele(m)
  const cg = carteGrise({ cv, region: h.region, pro: h.statut === 'pro' })
  const comp = complementDe(m.id)
  const options = [...(comp?.options ?? []), ...m.plus_values]
  return (
    <div className="rounded-2xl border border-ligne bg-surface-2/40 p-4">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-[13.5px] font-semibold">Fiche {m.nom}</p>
        <p className="text-[12px] text-texte-3">{[m.segment, m.cc ? `${m.cc} cm³` : null, m.a2 ? 'compatible A2' : null, m.annees].filter(Boolean).join(' · ')}</p>
      </div>
      <div className="mb-3 flex items-center gap-3 rounded-xl bg-surface px-3 py-2.5">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-[#ff375f] text-white"><ReceiptEuro size={16} /></span>
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-medium">Carte grise : {cg.pro ? 'aucune (achat en W garage)' : euros(cg.total)}</p>
          <p className="text-[11.5px] text-texte-3">
            {cg.pro ? 'Statut professionnel dans Réglages › Hypothèses.' : <>{cv} CV × {cg.tarif} € × 0,5 + 11 € + 2,76 € · {REGIONS[h.region]?.nom}{m.cv ? '' : ' · CV estimés d’après la cylindrée, à vérifier au P.6'}</>}
          </p>
        </div>
      </div>
      <div className={compact ? 'grid grid-cols-1 gap-3' : 'grid grid-cols-1 gap-3 md:grid-cols-2'}>
        <Bloc icone={<Star size={13} />} couleur="#34c759" titre="Points forts" lignes={comp?.points_forts ?? []} />
        <Bloc icone={<AlertTriangle size={13} />} couleur="#ff9f0a" titre="Points de vigilance" lignes={m.risques} />
        <Bloc icone={<ClipboardCheck size={13} />} couleur="#0a84ff" titre="À contrôler sur place" lignes={m.a_verifier} />
        <Bloc icone={<Sparkles size={13} />} couleur="#bf5af2" titre="Options, versions et couleurs recherchées" lignes={options} />
      </div>
    </div>
  )
}

function Bloc({ icone, couleur, titre, lignes }: { icone: ReactNode; couleur: string; titre: string; lignes: string[] }) {
  if (!lignes.length) return null
  return (
    <div>
      <p className="mb-1 flex items-center gap-1.5 text-[12px] font-semibold" style={{ color: couleur }}>{icone}{titre}</p>
      <ul className="space-y-0.5 text-[12.5px] leading-snug text-texte-2">
        {lignes.map((l) => <li key={l} className="flex gap-1.5"><span className="text-texte-3">•</span><span>{l}</span></li>)}
      </ul>
    </div>
  )
}

const Option = ({ m }: { m: Modele }) => <option value={m.id}>{m.nom}</option>

/** Liste des modèles : ceux de l'équipe, puis le reste du catalogue (ajouté à l'équipe au premier usage). */
export function OptionsModeles({ modeles }: { modeles: Modele[] }) {
  const tri = (l: Modele[]) => [...l].sort((x, y) => x.nom.localeCompare(y.nom, 'fr'))
  const equipe = tri(modeles.filter((x) => x.maj_le !== null))
  const catalogue = tri(modeles.filter((x) => x.maj_le === null))
  return (
    <>
      <optgroup label="Nos modèles">{equipe.map((x) => <Option key={x.id} m={x} />)}</optgroup>
      {catalogue.length > 0 && <optgroup label="Catalogue">{catalogue.map((x) => <Option key={x.id} m={x} />)}</optgroup>}
    </>
  )
}
