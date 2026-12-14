import { useEffect, useMemo, useRef, useState } from 'react'
import { euros, km } from '@shared/format'
import { STATUTS_ANNONCE, type Annonce } from '@shared/types'

/** Graduations « rondes » (500, 1 000, 2 000 €…) couvrant l'intervalle. */
function graduations(min: number, max: number, nombre = 5) {
  const brut = (max - min) / nombre
  const puissance = 10 ** Math.floor(Math.log10(brut || 1))
  const pas = [1, 2, 2.5, 5, 10].map((f) => f * puissance).find((p) => p >= brut) ?? brut
  const debut = Math.floor(min / pas) * pas
  const fin = Math.ceil(max / pas) * pas
  const t: number[] = []
  for (let v = debut; v <= fin + pas / 2; v += pas) t.push(Math.round(v))
  return t
}

/** Nuage de points prix / année (ou prix / kilométrage), coloré par statut. Survol : détail de l'annonce. */
export function NuagePrix({ annonces, axe = 'annee', hauteur = 260, onChoisir, cote }: { annonces: Annonce[]; axe?: 'annee' | 'km'; hauteur?: number; onChoisir?: (a: Annonce) => void; cote?: (x: number) => number }) {
  const [survol, setSurvol] = useState<Annonce | null>(null)
  const boite = useRef<HTMLDivElement>(null)
  const [L, setL] = useState(640)
  useEffect(() => {
    if (!boite.current) return
    const o = new ResizeObserver(([e]) => setL(Math.max(320, Math.round(e.contentRect.width))))
    o.observe(boite.current)
    return () => o.disconnect()
  }, [])
  const points = annonces.filter((a) => a.prix !== null && (axe === 'annee' ? a.annee !== null : a.km !== null))
  const dim = useMemo(() => {
    if (!points.length) return null
    const xs = points.map((a) => (axe === 'annee' ? a.annee! : a.km!))
    const ys = points.map((a) => a.prix!)
    if (cote && axe === 'annee') for (const x of [Math.min(...xs), Math.max(...xs)]) ys.push(cote(x))
    let [x0, x1] = [Math.min(...xs), Math.max(...xs)]
    if (axe === 'annee') { x0 -= 0.5; x1 += 0.5 }
    if (x0 === x1) { x0 -= 1; x1 += 1 }
    const ty = graduations(Math.min(...ys), Math.max(...ys))
    const tx = axe === 'annee' ? Array.from({ length: Math.round(x1 - x0) }, (_, i) => Math.ceil(x0) + i) : graduations(x0, x1)
    return { x0: axe === 'annee' ? x0 : tx[0], x1: axe === 'annee' ? x1 : tx[tx.length - 1], y0: ty[0], y1: ty[ty.length - 1], ty, tx }
  }, [points, axe, cote])
  if (!dim) return <div ref={boite}><p className="py-10 text-center text-[13px] text-texte-3">Pas encore assez d’annonces avec prix et {axe === 'annee' ? 'année' : 'kilométrage'}.</p></div>
  const G = 58, B = 26
  const X = (v: number) => G + ((v - dim.x0) / (dim.x1 - dim.x0)) * (L - G - 10)
  const Y = (v: number) => 8 + (1 - (v - dim.y0) / (dim.y1 - dim.y0)) * (hauteur - 8 - B)
  const etiquetteY = (t: number) => (t >= 1000 ? `${(t / 1000).toLocaleString('fr-FR')} k€` : `${t} €`)
  const pasX = Math.max(1, Math.ceil(dim.tx.length / Math.floor((L - G) / 56)))
  const couleur = (a: Annonce) => STATUTS_ANNONCE.find((s) => s.id === a.statut)!.couleur
  return (
    <div ref={boite} className="relative">
      <svg width={L} height={hauteur} viewBox={`0 0 ${L} ${hauteur}`} className="block select-none" role="img" aria-label="Prix des annonces">
        {dim.ty.map((t) => (
          <g key={t}>
            <line x1={G} x2={L - 6} y1={Y(t)} y2={Y(t)} stroke="var(--ligne)" />
            <text x={G - 8} y={Y(t) + 4} textAnchor="end" fontSize="11" fill="var(--texte-3)">{etiquetteY(t)}</text>
          </g>
        ))}
        {dim.tx.filter((_, i) => i % pasX === 0).map((t) => <text key={t} x={X(t)} y={hauteur - 6} textAnchor="middle" fontSize="11" fill="var(--texte-3)">{axe === 'annee' ? t : `${Math.round(t / 1000)} 000 km`}</text>)}
        {cote && axe === 'annee' && (
          <polyline fill="none" stroke="var(--accent)" strokeDasharray="4 4" strokeWidth="1.5" points={Array.from({ length: 21 }, (_, i) => dim.x0 + 0.5 + ((dim.x1 - dim.x0 - 1) * i) / 20).map((x) => `${X(x)},${Y(cote(x))}`).join(' ')} />
        )}
        {points.map((a) => (
          <circle
            key={a.id}
            cx={X(axe === 'annee' ? a.annee! + (parseInt(a.id.slice(0, 2), 16) / 255 - 0.5) * 0.4 : a.km!)}
            cy={Y(a.prix!)}
            r={survol?.id === a.id ? 7 : 5}
            fill={couleur(a)}
            fillOpacity={a.statut === 'en_vente' ? 0.9 : 0.55}
            stroke="var(--surface)"
            strokeWidth="1.5"
            className="cursor-pointer transition-all"
            onMouseEnter={() => setSurvol(a)}
            onMouseLeave={() => setSurvol(null)}
            onClick={() => onChoisir?.(a)}
          />
        ))}
      </svg>
      <div className="mt-1 flex flex-wrap items-center gap-4 text-[11.5px] text-texte-3">
        {STATUTS_ANNONCE.map((s) => <span key={s.id} className="inline-flex items-center gap-1.5"><i className="size-2 rounded-full" style={{ background: s.couleur }} />{s.libelle}</span>)}
        {cote && axe === 'annee' && <span className="inline-flex items-center gap-1.5"><i className="h-0 w-4 border-t-[1.5px] border-dashed border-accent" />Cote de la fiche</span>}
      </div>
      {survol && (
        <div className="verre pointer-events-none absolute top-2 right-2 max-w-[280px] rounded-xl border border-ligne px-3 py-2 text-[12px] shadow-flottant">
          <p className="font-semibold">{survol.titre}</p>
          <p className="text-texte-2">{euros(survol.prix)} · {survol.annee ?? '–'} · {km(survol.km)}</p>
          <p className="text-texte-3">{STATUTS_ANNONCE.find((s) => s.id === survol.statut)!.libelle}{survol.ville ? ` · ${survol.ville}` : ''}</p>
        </div>
      )}
    </div>
  )
}
