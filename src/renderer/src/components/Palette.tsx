import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { Bell, Bike, BookOpen, Database, Layers, LayoutDashboard, LineChart, ReceiptEuro, Search, Settings } from 'lucide-react'
import { normaliser, trouverModeles } from '@shared/calculs'
import { useEquipe } from '../lib/equipe'
import { cx } from './ui'

const PAGES = [
  { libelle: 'Tableau de bord', vers: '/', icone: LayoutDashboard },
  { libelle: 'Rechercher', vers: '/rechercher', icone: Search },
  { libelle: 'Base d’annonces', vers: '/annonces', icone: Database },
  { libelle: 'Prix du marché', vers: '/marche', icone: LineChart },
  { libelle: 'Modèles', vers: '/modeles', icone: Layers },
  { libelle: 'Nos motos', vers: '/motos', icone: Bike },
  { libelle: 'Carte grise', vers: '/carte-grise', icone: ReceiptEuro },
  { libelle: 'Alertes', vers: '/alertes', icone: Bell },
  { libelle: 'Méthode', vers: '/methode', icone: BookOpen },
  { libelle: 'Réglages', vers: '/reglages', icone: Settings }
]

/** Recherche rapide (⌘K) : modèles et pages ; Entrée sur un texte libre lance la recherche d'annonces. */
export function Palette({ ouverte, onFermer }: { ouverte: boolean; onFermer: () => void }) {
  const naviguer = useNavigate()
  const { modeles } = useEquipe()
  const [texte, setTexte] = useState('')
  const [index, setIndex] = useState(0)
  useEffect(() => {
    if (ouverte) {
      setTexte('')
      setIndex(0)
    }
  }, [ouverte])
  const resultats = useMemo(() => {
    const t = texte.trim()
    const m = (t ? trouverModeles(modeles, t) : modeles.filter((x) => x.suivi).slice(0, 5)).slice(0, 8).map((x) => ({ libelle: x.nom, detail: x.segment ?? '', vers: `/modeles/${x.id}`, icone: Layers }))
    const p = PAGES.filter((x) => !t || normaliser(x.libelle).includes(normaliser(t))).map((x) => ({ ...x, detail: 'Aller à' }))
    const libre = t ? [{ libelle: `Chercher « ${t} » sur Leboncoin`, detail: 'Recherche libre', vers: `/rechercher?q=${encodeURIComponent(t)}`, icone: Search }] : []
    return [...m, ...p, ...libre]
  }, [texte, modeles])
  if (!ouverte) return null
  const aller = (vers: string) => {
    onFermer()
    naviguer(vers)
  }
  return createPortal(
    <div className="anim-fondu fixed inset-0 z-50 flex items-start justify-center bg-black/20 pt-[14vh]" onMouseDown={(e) => e.target === e.currentTarget && onFermer()}>
      <div className="verre anim-apparition w-full max-w-[560px] overflow-hidden rounded-[18px] border border-ligne shadow-flottant">
        <div className="flex items-center gap-2.5 border-b border-ligne px-4">
          <Search size={17} className="text-texte-3" />
          <input
            autoFocus
            className="h-12 flex-1 bg-transparent text-[15px] outline-none"
            placeholder="Un modèle (MT-07, Z900…) ou une page"
            value={texte}
            onChange={(e) => { setTexte(e.target.value); setIndex(0) }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') onFermer()
              if (e.key === 'ArrowDown') { e.preventDefault(); setIndex((i) => Math.min(i + 1, resultats.length - 1)) }
              if (e.key === 'ArrowUp') { e.preventDefault(); setIndex((i) => Math.max(i - 1, 0)) }
              if (e.key === 'Enter' && resultats[index]) aller(resultats[index].vers)
            }}
          />
        </div>
        <div className="max-h-[52vh] overflow-y-auto p-1.5">
          {resultats.map((r, i) => (
            <button key={r.vers + r.libelle} onMouseEnter={() => setIndex(i)} onClick={() => aller(r.vers)} className={cx('flex w-full items-center gap-3 rounded-[10px] px-3 py-2 text-left text-[13.5px]', i === index && 'bg-accent text-white')}>
              <r.icone size={15} className={i === index ? 'text-white' : 'text-texte-3'} />
              <span className="flex-1">{r.libelle}</span>
              <span className={cx('text-[12px]', i === index ? 'text-white/80' : 'text-texte-3')}>{r.detail}</span>
            </button>
          ))}
        </div>
      </div>
    </div>,
    document.body
  )
}
