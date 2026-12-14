import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { ExternalLink } from 'lucide-react'
import { prenom } from '@shared/format'
import { av } from '../lib/av'
import { cx, teinteDe } from './ui'

/** Pastille ronde aux initiales d'un membre, couleur stable par personne. */
export function Avatar({ email, nom, taille = 22, enLigne }: { email: string | null | undefined; nom?: string; taille?: number; enLigne?: boolean }) {
  const n = nom || prenom(email)
  const initiales = n.split(/\s+/).map((x) => x[0]).join('').slice(0, 2).toUpperCase()
  const pastille = Math.max(7, Math.round(taille * 0.36))
  return (
    <span className="relative inline-flex shrink-0">
      <span
        title={n}
        className="inline-flex items-center justify-center rounded-full font-semibold text-white"
        style={{ width: taille, height: taille, fontSize: taille * 0.42, background: teinteDe(email || n) }}
      >
        {initiales || '?'}
      </span>
      {enLigne && <span className="pastille-en-ligne absolute -right-px -bottom-px rounded-full bg-[#34c759] ring-2 ring-[var(--barre)]" style={{ width: pastille, height: pastille }} />}
    </span>
  )
}

/** Champ numérique avec unité ; renvoie un nombre ou null si vide. */
export function ChampNombre({ libelle, valeur, onChange, unite, aide, className, placeholder, min, pas }: {
  libelle?: string; valeur: number | null | undefined; onChange: (v: number | null) => void; unite?: string; aide?: ReactNode; className?: string; placeholder?: string; min?: number; pas?: number
}) {
  const [texte, setTexte] = useState(valeur === null || valeur === undefined ? '' : String(valeur))
  useEffect(() => {
    const actuel = texte.trim() === '' ? null : Number(texte.replace(/\s/g, '').replace(',', '.'))
    if (actuel !== (valeur ?? null)) setTexte(valeur === null || valeur === undefined ? '' : String(valeur))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [valeur])
  return (
    <label className={cx('block', className)}>
      {libelle && <span className="mb-1 block text-[12px] font-medium text-texte-2">{libelle}</span>}
      <div className="relative">
        <input
          className={cx('champ tabular-nums', unite && 'pr-9')}
          inputMode="decimal"
          value={texte}
          placeholder={placeholder}
          min={min}
          step={pas}
          onChange={(e) => {
            setTexte(e.target.value)
            const t = e.target.value.replace(/\s/g, '').replace(',', '.')
            if (t === '') return onChange(null)
            const n = Number(t)
            if (Number.isFinite(n)) onChange(n)
          }}
        />
        {unite && <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[12px] text-texte-3">{unite}</span>}
      </div>
      {aide && <span className="mt-1 block text-[11.5px] text-texte-3">{aide}</span>}
    </label>
  )
}

/** Chiffre clé (tableau de bord, en-têtes de fiche). */
export function Chiffre({ libelle, valeur, detail, couleur, teinte }: { libelle: string; valeur: ReactNode; detail?: ReactNode; couleur?: string; teinte?: string }) {
  return (
    <section className="rounded-carte border border-ligne bg-surface px-5 py-4 shadow-carte" style={{ '--teinte': teinte } as CSSProperties}>
      <p className="text-[12px] font-medium text-texte-3">{libelle}</p>
      <p className="mt-1 text-[22px] font-semibold tracking-tight tabular-nums" style={{ color: couleur }}>{valeur}</p>
      {detail && <p className="mt-0.5 text-[12px] text-texte-3">{detail}</p>}
    </section>
  )
}

export function LienExterne({ url, children, className }: { url: string | null; children?: ReactNode; className?: string }) {
  if (!url || !/^https:\/\//.test(url)) return null
  return (
    <button onClick={(e) => { e.stopPropagation(); void av().lien(url) }} className={cx('inline-flex items-center gap-1 text-accent hover:underline', className)}>
      {children ?? 'Voir'} <ExternalLink size={12} />
    </button>
  )
}

export function Liste({ points }: { points: string[] }) {
  return (
    <ul className="space-y-1.5 text-[13px] leading-relaxed text-texte-2">
      {points.map((p, i) => (
        <li key={i} className="flex gap-2"><span className="mt-[7px] size-1.5 shrink-0 rounded-full bg-texte-3/60" />{p}</li>
      ))}
    </ul>
  )
}

/** Trois points de liquidité (facilité de revente). */
export function Liquidite({ n }: { n: number }) {
  return (
    <span className="inline-flex gap-0.5" title={`Liquidité ${n}/3`}>
      {[1, 2, 3].map((i) => <i key={i} className={cx('size-1.5 rounded-full', i <= n ? 'bg-succes' : 'bg-ligne')} />)}
    </span>
  )
}

export function Ligne({ libelle, valeur, fort }: { libelle: ReactNode; valeur: ReactNode; fort?: boolean }) {
  return (
    <div className={cx('flex items-baseline justify-between gap-3 border-b border-ligne py-1.5 text-[13px] last:border-0', fort ? 'font-semibold' : 'text-texte-2')}>
      <span>{libelle}</span>
      <span className="tabular-nums text-texte">{valeur}</span>
    </div>
  )
}
