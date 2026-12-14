import { useEffect, useState, type ButtonHTMLAttributes, type CSSProperties, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import { createPortal } from 'react-dom'
import { Link, useLocation } from 'react-router-dom'
import { X, type LucideIcon } from 'lucide-react'
import { sectionDe } from '../lib/sections'

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(' ')
}

type Variante = 'principal' | 'secondaire' | 'discret' | 'danger'
export function Bouton({ variante = 'secondaire', icone: Icone, petit, className, children, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variante?: Variante; icone?: LucideIcon; petit?: boolean }) {
  return (
    <button
      {...p}
      className={cx(
        'inline-flex select-none items-center justify-center gap-1.5 rounded-full font-medium transition-all duration-150 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45',
        petit ? 'h-7 px-3 text-[12.5px]' : 'h-8 px-4 text-[13px]',
        variante === 'principal' && 'bouton-principal bg-accent text-white hover:brightness-110',
        variante === 'secondaire' && 'border border-ligne bg-surface text-texte shadow-[0_1px_1px_rgb(0_0_0/0.04)] hover:bg-surface-2',
        variante === 'discret' && 'text-texte-2 hover:bg-surface-2 hover:text-texte',
        variante === 'danger' && 'bg-danger text-white hover:brightness-110',
        className
      )}
    >
      {Icone && <Icone size={petit ? 14 : 15} strokeWidth={2} />}
      {children}
    </button>
  )
}

export function Champ({ libelle, erreur, aide, className, ...p }: InputHTMLAttributes<HTMLInputElement> & { libelle?: string; erreur?: string | null; aide?: string }) {
  return (
    <label className={cx('block', className)}>
      {libelle && <span className="mb-1 block text-[12px] font-medium text-texte-2">{libelle}</span>}
      <input {...p} aria-invalid={erreur ? true : undefined} className="champ" />
      {erreur ? <span className="mt-1 block text-[12px] text-danger">{erreur}</span> : aide ? <span className="mt-1 block text-[11.5px] text-texte-3">{aide}</span> : null}
    </label>
  )
}

export function ZoneTexte({ libelle, className, ...p }: TextareaHTMLAttributes<HTMLTextAreaElement> & { libelle?: string }) {
  return (
    <label className={cx('block', className)}>
      {libelle && <span className="mb-1 block text-[12px] font-medium text-texte-2">{libelle}</span>}
      <textarea {...p} className="champ min-h-[72px] resize-y" />
    </label>
  )
}

export function Selection({ libelle, className, children, ...p }: SelectHTMLAttributes<HTMLSelectElement> & { libelle?: string }) {
  return (
    <label className={cx('block', className)}>
      {libelle && <span className="mb-1 block text-[12px] font-medium text-texte-2">{libelle}</span>}
      <select {...p} className="champ appearance-auto">
        {children}
      </select>
    </label>
  )
}

export function Case({ libelle, checked, onChange }: { libelle: ReactNode; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 text-[13px]">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="size-4 accent-[var(--accent)]" />
      {libelle}
    </label>
  )
}

export function Pastille({ couleur, children, onClick, actif }: { couleur?: string; children: ReactNode; onClick?: () => void; actif?: boolean }) {
  const Tag = onClick ? 'button' : 'span'
  return (
    <Tag
      onClick={onClick}
      className={cx(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[12px] font-medium transition-colors',
        onClick && 'cursor-pointer',
        actif === undefined ? 'bg-surface-2 text-texte-2' : actif ? 'bg-accent text-white' : 'bg-surface-2 text-texte-2 hover:text-texte'
      )}
    >
      {couleur && <span className="size-2 rounded-full" style={{ background: couleur }} />}
      {children}
    </Tag>
  )
}

/** Teintes douces (style Apple) attribuées de façon stable à partir d'un texte. */
export const TEINTES = ['#0a84ff', '#5e5ce6', '#bf5af2', '#ff375f', '#ff9f0a', '#30b0c7', '#34c759', '#ac8e68']
export function teinteDe(texte: string): string {
  let h = 0
  for (const c of texte) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return TEINTES[h % TEINTES.length]
}

export function Carte({ titre, action, children, className, icone: Icone }: { titre?: ReactNode; action?: ReactNode; children: ReactNode; className?: string; icone?: LucideIcon }) {
  return (
    <section className={cx('rounded-carte border border-ligne bg-surface p-6 shadow-carte', className)}>
      {(titre || action) && (
        <header className="mb-3 flex items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-[14px] font-semibold">
            {Icone && <span className="pastille-icone" style={{ '--teinte': teinteDe(typeof titre === 'string' ? titre : Icone.displayName ?? '') } as CSSProperties}><Icone size={15} /></span>}
            {titre}
          </h2>
          {action}
        </header>
      )}
      {children}
    </section>
  )
}

export function EnTetePage({ titre, sousTitre, actions }: { titre: string; sousTitre?: ReactNode; actions?: ReactNode }) {
  const { pathname } = useLocation()
  const section = sectionDe(pathname)
  const onglets = section && section.onglets.some((o) => o.vers === pathname) ? section.onglets : []
  return (
    <header className={cx('zone-glisser sticky top-0 z-20 flex min-h-[64px] justify-between gap-4 border-b border-ligne bg-fond/85 px-8 pt-3 backdrop-blur-xl', onglets.length ? 'items-end pb-0' : 'items-center pb-3')}>
      <div>
        {onglets.length ? <p className="text-[11.5px] font-semibold text-texte-3">{section!.libelle}</p> : null}
        <h1 className="text-[22px] font-semibold tracking-tight">{titre}</h1>
        {sousTitre && <p className="text-[12.5px] text-texte-3">{sousTitre}</p>}
        {onglets.length ? (
          <nav className="mt-2 flex gap-5" aria-label={section!.libelle}>
            {onglets.map((o) => <Link key={o.vers} to={o.vers} className={cx('-mb-px border-b-2 pb-2 text-[13px] font-medium transition-colors', o.vers === pathname ? 'border-accent text-texte' : 'border-transparent text-texte-3 hover:text-texte')}>{o.libelle}</Link>)}
          </nav>
        ) : null}
      </div>
      <div className={cx('flex items-center gap-2', onglets.length > 0 && 'pb-3')}>{actions}</div>
    </header>
  )
}

export function EtatVide({ icone: Icone, titre, texte, action }: { icone: LucideIcon; titre: string; texte?: string; action?: ReactNode }) {
  return (
    <div className="anim-fondu flex flex-col items-center justify-center px-6 py-16 text-center">
      <div className="anim-flotte mb-4 flex size-14 items-center justify-center rounded-2xl bg-accent-doux">
        <Icone size={26} className="text-accent" strokeWidth={1.6} />
      </div>
      <h3 className="text-[15px] font-semibold">{titre}</h3>
      {texte && <p className="mt-1 max-w-[380px] text-[13px] leading-relaxed text-texte-3">{texte}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

export function Segments<T extends string>({ valeur, options, onChange }: { valeur: T; options: { id: T; libelle: string; icone?: LucideIcon }[]; onChange: (v: T) => void }) {
  return (
    <div className="inline-flex rounded-full bg-surface-2 p-0.5">
      {options.map((o) => (
        <button
          key={o.id}
          onClick={() => onChange(o.id)}
          className={cx(
            'inline-flex h-7 items-center gap-1.5 rounded-full px-3.5 text-[12.5px] font-medium transition-all',
            valeur === o.id ? 'bg-surface text-texte shadow-sm' : 'text-texte-2 hover:text-texte'
          )}
        >
          {o.icone && <o.icone size={14} />}
          {o.libelle}
        </button>
      ))}
    </div>
  )
}

export function Modale({ ouverte, titre, onFermer, children, pied, large }: { ouverte: boolean; titre: string; onFermer: () => void; children: ReactNode; pied?: ReactNode; large?: boolean }) {
  useEffect(() => {
    if (!ouverte) return
    const f = (e: KeyboardEvent) => e.key === 'Escape' && onFermer()
    window.addEventListener('keydown', f)
    return () => window.removeEventListener('keydown', f)
  }, [ouverte, onFermer])
  if (!ouverte) return null
  return createPortal(
    <div className="anim-fondu fixed inset-0 z-50 flex items-center justify-center bg-black/25 p-6" onMouseDown={(e) => e.target === e.currentTarget && onFermer()}>
      <div role="dialog" aria-modal="true" aria-label={titre} className={cx('anim-apparition flex max-h-[88vh] w-full flex-col overflow-hidden rounded-[22px] border border-ligne bg-surface shadow-flottant', large ? 'max-w-[900px]' : 'max-w-[560px]')}>
        <header className="flex items-center justify-between border-b border-ligne px-6 py-4">
          <h2 className="text-[15px] font-semibold">{titre}</h2>
          <button aria-label="Fermer" onClick={onFermer} className="rounded-full p-1.5 text-texte-3 hover:bg-surface-2 hover:text-texte">
            <X size={16} />
          </button>
        </header>
        <div className="overflow-y-auto px-6 py-5">{children}</div>
        {pied && <footer className="flex justify-end gap-2 border-t border-ligne bg-surface-2/40 px-6 py-3.5">{pied}</footer>}
      </div>
    </div>,
    document.body
  )
}

/** Boîte de confirmation (remplace window.confirm). */
export function useConfirmation() {
  const [etat, setEtat] = useState<{ titre: string; texte: string; libelle: string; danger?: boolean; resoudre: (v: boolean) => void } | null>(null)
  const confirmer = (titre: string, texte: string, libelle = 'Confirmer', danger = false) =>
    new Promise<boolean>((resoudre) => setEtat({ titre, texte, libelle, danger, resoudre }))
  const fermer = (v: boolean) => {
    etat?.resoudre(v)
    setEtat(null)
  }
  const element = (
    <Modale
      ouverte={!!etat}
      titre={etat?.titre ?? ''}
      onFermer={() => fermer(false)}
      pied={
        <>
          <Bouton onClick={() => fermer(false)}>Annuler</Bouton>
          <Bouton variante={etat?.danger ? 'danger' : 'principal'} onClick={() => fermer(true)} autoFocus>
            {etat?.libelle}
          </Bouton>
        </>
      }
    >
      <p className="text-[13.5px] leading-relaxed text-texte-2">{etat?.texte}</p>
    </Modale>
  )
  return { confirmer, element }
}

export function Chargement() {
  return (
    <div className="flex items-center justify-center py-16">
      <div className="size-5 animate-spin rounded-full border-2 border-ligne border-t-accent" />
    </div>
  )
}

export function MessageErreur({ message, onReessayer }: { message: string; onReessayer?: () => void }) {
  return (
    <div role="alert" className="m-8 rounded-carte border border-danger/30 bg-danger/5 p-4 text-[13px]">
      <p className="font-medium text-danger">Une erreur est survenue</p>
      <p className="mt-1 text-texte-2">{message}</p>
      {onReessayer && (
        <Bouton petit className="mt-3" onClick={onReessayer}>
          Réessayer
        </Bouton>
      )}
    </div>
  )
}
