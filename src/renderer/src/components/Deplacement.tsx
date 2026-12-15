import { useEffect, useState } from 'react'
import { Car } from 'lucide-react'
import { duree } from '@shared/trajet'
import { euros } from '@shared/format'
import { useDeplacement } from '../lib/trajet'
import { useEquipe } from '../lib/equipe'

/** Encadré « aller voir la moto » : distance, durée, coût aller-retour et marge restante. */
export function Deplacement({ lieu, marge }: { lieu: string | null | undefined; marge?: number | null }) {
  const { hypotheses: h } = useEquipe()
  const [differe, setDiffere] = useState(lieu)
  useEffect(() => {
    const t = setTimeout(() => setDiffere(lieu), 700) // pendant la frappe, on attend que la ville soit complète
    return () => clearTimeout(t)
  }, [lieu])
  const { d, chargement, introuvable } = useDeplacement(differe, h)
  return (
    <div className="rounded-2xl bg-surface-2/60 p-4">
      <p className="mb-2 flex items-center gap-1.5 text-[12px] font-semibold text-texte-3"><Car size={13} /> Déplacement depuis {h.depart_ville}</p>
      {!lieu?.trim() ? <p className="text-[12.5px] text-texte-3">Renseignez la ville de l’annonce pour calculer le trajet.</p>
        : chargement && !d ? <p className="text-[12.5px] text-texte-3">Calcul du trajet…</p>
        : introuvable || !d ? <p className="text-[12.5px] text-texte-3">Lieu « {lieu} » introuvable : précisez la ville ou le code postal.</p>
        : (
          <>
            <p className="text-[15px] font-semibold">{Math.round(d.km)} km · {duree(d.minutesAller)}</p>
            <p className="mt-1 text-[12.5px] text-texte-2">Aller-retour {Math.round(d.allerRetour)} km ≈ <b>{euros(d.cout)}</b> ({String(h.cout_km).replace('.', ',')} €/km){d.estime ? ' · distance estimée' : ''}</p>
            {marge !== undefined && marge !== null && <p className={`mt-1 text-[12.5px] font-medium ${marge - d.cout >= h.marge_visee ? 'text-succes' : marge - d.cout >= 0 ? 'text-alerte' : 'text-danger'}`}>Marge après déplacement : {euros(marge - d.cout)}</p>}
          </>
        )}
    </div>
  )
}

/** Distance seule, pour la liste des annonces. */
export function Distance({ lieu }: { lieu: string | null | undefined }) {
  const { hypotheses } = useEquipe()
  const { d } = useDeplacement(lieu, hypotheses)
  if (!d) return null
  return <span className="text-[11.5px] text-texte-3">{Math.round(d.km)} km · {euros(d.cout)}</span>
}
