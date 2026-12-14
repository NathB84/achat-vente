import { useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Search } from 'lucide-react'
import { potentiel, trouverModeles } from '@shared/calculs'
import { euros } from '@shared/format'
import { CONTROLES_COMMUNS } from '@shared/donnees-initiales'
import { Carte, EnTetePage, Pastille } from '../components/ui'
import { Liquidite, Liste } from '../components/communs'
import { CarteRecherche } from '../components/CarteRecherche'
import { useEquipe } from '../lib/equipe'

export function PageRechercher() {
  const naviguer = useNavigate()
  const [params, setParams] = useSearchParams()
  const libre = params.get('q') ?? ''
  const { modeles, hypotheses } = useEquipe()
  const [texte, setTexte] = useState(libre)
  const [index, setIndex] = useState(0)
  const suggestions = useMemo(() => trouverModeles(modeles, texte).slice(0, 7), [modeles, texte])
  const galerie = useMemo(() => modeles.filter((m) => m.suivi).map((m) => ({ m, p: potentiel(m, hypotheses) })).sort((a, b) => b.p.marge - a.p.marge), [modeles, hypotheses])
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
          <>
            <h2 className="pt-2 text-[13px] font-semibold text-texte-3">Modèles suivis, du plus rentable au moins rentable</h2>
            <div className="grid grid-cols-2 gap-4 xl:grid-cols-3 2xl:grid-cols-4">
              {galerie.map(({ m, p }) => (
                <Link key={m.id} to={`/modeles/${m.id}`}>
                  <section className="h-full rounded-carte border border-ligne bg-surface p-5 shadow-carte">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[11.5px] font-medium text-texte-3">{m.marque}</p>
                        <h3 className="text-[15px] font-semibold">{m.nom.replace(`${m.marque} `, '')}</h3>
                      </div>
                      <Liquidite n={m.liquidite} />
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {m.segment && <Pastille>{m.segment}</Pastille>}
                      {m.a2 && <Pastille couleur="#34c759">A2</Pastille>}
                    </div>
                    <div className="mt-4 flex items-end justify-between">
                      <div>
                        <p className="text-[11.5px] text-texte-3">Acheter jusqu’à</p>
                        <p className="text-[15px] font-semibold tabular-nums">{euros(Math.round(p.achat / 100) * 100)}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-[11.5px] text-texte-3">Marge potentielle</p>
                        <p className={`text-[15px] font-semibold tabular-nums ${p.marge > 0 ? 'text-succes' : 'text-danger'}`}>{euros(p.marge)}</p>
                      </div>
                    </div>
                  </section>
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
    </>
  )
}
