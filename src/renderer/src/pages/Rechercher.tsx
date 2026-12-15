import { useMemo, useState, type ReactNode } from 'react'
import { avecCatalogue } from '@shared/catalogue'
import type { Modele } from '@shared/types'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ChevronRight, Search, Star } from 'lucide-react'
import { potentiel, trouverModeles } from '@shared/calculs'
import { euros } from '@shared/format'
import { CONTROLES_COMMUNS } from '@shared/donnees-initiales'
import { Carte, EnTetePage, Pastille, cx, teinteDe } from '../components/ui'
import { Liquidite, Liste } from '../components/communs'
import { CarteRecherche } from '../components/CarteRecherche'
import { useEquipe } from '../lib/equipe'

export function PageRechercher() {
  const naviguer = useNavigate()
  const [params, setParams] = useSearchParams()
  const libre = params.get('q') ?? ''
  const { modeles } = useEquipe()
  const [texte, setTexte] = useState(libre)
  const [index, setIndex] = useState(0)
  const tous = useMemo(() => avecCatalogue(modeles), [modeles])
  const suggestions = useMemo(() => trouverModeles(tous, texte).slice(0, 7), [tous, texte])
  const valider = () => {
    const s = suggestions[index]
    if (s) naviguer(`/modeles/${s.id}`)
    else if (texte.trim()) setParams({ q: texte.trim() })
  }
  return (
    <>
      <EnTetePage titre="Rechercher" sousTitre="Tapez un modèle : fiche, cote, marge et annonces préfiltrées." />
      <div className="space-y-5 p-8">
        <div className="relative mx-auto max-w-[680px]">
          <Search size={18} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-texte-3" />
          <input
            autoFocus
            className="champ h-12 rounded-2xl pl-11 text-[15px] shadow-carte"
            placeholder="MT-07, Z900, Tracer 9, CB500…"
            value={texte}
            onChange={(e) => { setTexte(e.target.value); setIndex(0) }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') { e.preventDefault(); setIndex((i) => Math.min(i + 1, suggestions.length - 1)) }
              if (e.key === 'ArrowUp') { e.preventDefault(); setIndex((i) => Math.max(i - 1, 0)) }
              if (e.key === 'Enter') valider()
            }}
          />
          {texte.trim() && !libre && (
            <div className="anim-apparition absolute inset-x-0 top-14 z-10 overflow-hidden rounded-2xl border border-ligne bg-surface p-1.5 shadow-flottant">
              {suggestions.map((m, i) => (
                <button key={m.id} onMouseEnter={() => setIndex(i)} onClick={() => naviguer(`/modeles/${m.id}`)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-[13.5px] ${i === index ? 'bg-accent text-white' : ''}`}>
                  <span className="flex-1 font-medium">{m.nom}</span>
                  <span className={i === index ? 'text-white/80' : 'text-texte-3'}>{m.segment}</span>
                </button>
              ))}
              <button onClick={() => setParams({ q: texte.trim() })} className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-[13px] text-texte-2 hover:bg-surface-2">
                <Search size={14} /> Chercher « {texte.trim()} » sans fiche modèle
              </button>
            </div>
          )}
        </div>

        {libre ? (
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            <div className="space-y-5">
              <CarteRecherche key={libre} modele={null} texteLibre={libre} />
              <p className="text-[12.5px] text-texte-3">Pas de fiche pour « {libre} ». <Link className="text-accent" to="/modeles?nouveau=1">Créer la fiche</Link> pour suivre sa cote et sa marge.</p>
            </div>
            <Carte titre="Contrôles communs à toutes les motos">
              <div className="space-y-4">{CONTROLES_COMMUNS.map((c) => <div key={c.titre}><p className="mb-1.5 text-[13px] font-semibold">{c.titre}</p><Liste points={c.points} /></div>)}</div>
            </Carte>
          </div>
        ) : (
          <ParMarque modeles={tous} />
        )}
      </div>
    </>
  )
}

const SUIVIS = '★'

/** Navigation par marque, puis modèles rangés par catégorie. */
function ParMarque({ modeles }: { modeles: Modele[] }) {
  const { hypotheses } = useEquipe()
  const [params, setParams] = useSearchParams()
  const [a2, setA2] = useState(false)
  const marques = useMemo(() => {
    const n = new Map<string, number>()
    for (const m of modeles) n.set(m.marque, (n.get(m.marque) ?? 0) + 1)
    return [...n.entries()].sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0], 'fr'))
  }, [modeles])
  const suivis = modeles.filter((m) => m.suivi).length
  const marque = params.get('marque') ?? (suivis ? SUIVIS : marques[0]?.[0])
  const choisir = (x: string) => setParams({ marque: x }, { replace: true })

  const groupes = useMemo(() => {
    const liste = modeles
      .filter((m) => (marque === SUIVIS ? m.suivi : m.marque === marque))
      .filter((m) => !a2 || m.a2)
      .map((m) => ({ m, p: potentiel(m, hypotheses) }))
    const g = new Map<string, typeof liste>()
    for (const x of liste) {
      const cle = x.m.segment ?? 'Autres'
      g.set(cle, [...(g.get(cle) ?? []), x])
    }
    for (const l of g.values()) l.sort((x, y) => y.p.marge - x.p.marge)
    return [...g.entries()].sort((x, y) => y[1].length - x[1].length || x[0].localeCompare(y[0], 'fr'))
  }, [modeles, marque, a2, hypotheses])

  return (
    <div className="grid grid-cols-[220px_1fr] gap-5">
      <nav className="self-start rounded-carte border border-ligne bg-surface p-2 shadow-carte" aria-label="Marques">
        {suivis > 0 && <BoutonMarque actif={marque === SUIVIS} onClick={() => choisir(SUIVIS)} nom="Nos modèles suivis" nombre={suivis} icone={<Star size={13} />} />}
        <p className="px-2.5 pt-2.5 pb-1 text-[11px] font-semibold text-texte-3">Marques</p>
        {marques.map(([nom, n]) => <BoutonMarque key={nom} actif={marque === nom} onClick={() => choisir(nom)} nom={nom} nombre={n} />)}
      </nav>
      <div className="min-w-0 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-[17px] font-semibold">{marque === SUIVIS ? 'Nos modèles suivis' : marque}</h2>
          <label className="flex items-center gap-2 text-[12.5px] text-texte-2"><input type="checkbox" checked={a2} onChange={(e) => setA2(e.target.checked)} /> Compatibles A2 seulement</label>
        </div>
        {groupes.length === 0 && <p className="text-[13px] text-texte-3">Aucun modèle.</p>}
        {groupes.map(([segment, liste]) => (
          <section key={segment} className="overflow-hidden rounded-carte border border-ligne bg-surface shadow-carte">
            <header className="flex items-center justify-between border-b border-ligne bg-surface-2/40 px-4 py-2">
              <h3 className="text-[12.5px] font-semibold text-texte-2">{segment}</h3>
              <span className="text-[11.5px] text-texte-3">{liste.length} modèle{liste.length > 1 ? 's' : ''}</span>
            </header>
            <ul className="divide-y divide-ligne">
              {liste.map(({ m, p }) => (
                <li key={m.id}>
                  <Link to={`/modeles/${m.id}`} className="flex items-center gap-4 px-4 py-2.5 transition-colors hover:bg-surface-2/50">
                    <div className="min-w-0 flex-1">
                      <p className="flex items-center gap-2 truncate text-[13.5px] font-medium">
                        {marque === SUIVIS ? m.nom : m.nom.replace(`${m.marque} `, '')}
                        {m.a2 && <Pastille couleur="#34c759">A2</Pastille>}
                        {m.suivi && marque !== SUIVIS && <Star size={12} className="text-[#ff9f0a]" aria-label="Suivi" />}
                      </p>
                      <p className="truncate text-[12px] text-texte-3">{[m.cc ? `${m.cc} cm³` : null, m.annees].filter(Boolean).join(' · ')}</p>
                    </div>
                    <span className="hidden w-[64px] justify-center md:flex"><Liquidite n={m.liquidite} /></span>
                    <div className="w-[110px] text-right">
                      <p className="text-[11px] text-texte-3">Acheter jusqu’à</p>
                      <p className="text-[13.5px] font-semibold tabular-nums">{euros(Math.round(p.achat / 100) * 100)}</p>
                    </div>
                    <div className="w-[96px] text-right">
                      <p className="text-[11px] text-texte-3">Marge</p>
                      <p className={cx('text-[13.5px] font-semibold tabular-nums', p.marge > 0 ? 'text-succes' : 'text-danger')}>{euros(p.marge)}</p>
                    </div>
                    <ChevronRight size={16} className="text-texte-3" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
        <p className="text-[12px] text-texte-3">Marge potentielle pour une moto de {hypotheses.age_vise} ans achetée {hypotheses.decote_achat} % sous la cote (Réglages › Hypothèses). Les modèles du catalogue rejoignent vos modèles dès qu’une annonce s’y rattache.</p>
      </div>
    </div>
  )
}

function BoutonMarque({ actif, onClick, nom, nombre, icone }: { actif: boolean; onClick: () => void; nom: string; nombre: number; icone?: ReactNode }) {
  return (
    <button onClick={onClick} className={cx('flex h-8 w-full items-center gap-2 rounded-[9px] px-2.5 text-left text-[13px]', actif ? 'bg-accent text-white' : 'text-texte-2 hover:bg-surface-2')}>
      <span className="flex size-5 shrink-0 items-center justify-center rounded-md text-[10.5px] font-bold text-white" style={{ background: actif ? 'rgba(255,255,255,.25)' : teinteDe(nom) }}>{icone ?? nom[0]}</span>
      <span className="flex-1 truncate">{nom}</span>
      <span className={cx('text-[11.5px] tabular-nums', actif ? 'text-white/80' : 'text-texte-3')}>{nombre}</span>
    </button>
  )
}
