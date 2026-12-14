import { useEffect, useState, type CSSProperties } from 'react'
import { NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { BookOpen, Bike, Database, LayoutDashboard, LineChart, ReceiptEuro, Search, Settings, Layers } from 'lucide-react'
import { modeleDepuisTitre, validerAnnonceLue } from '@shared/calculs'
import { euros, km } from '@shared/format'
import { cx } from './components/ui'
import { Avatar } from './components/communs'
import { Palette } from './components/Palette'
import { av } from './lib/av'
import { enregistrerAnnonce, exporterTout } from './lib/base'
import { useEquipe } from './lib/equipe'
import { useToast } from './lib/toast'
import { PageTableauDeBord } from './pages/TableauDeBord'
import { PageRechercher } from './pages/Rechercher'
import { PageFicheModele } from './pages/FicheModele'
import { PageAnnonces } from './pages/Annonces'
import { PageMarche } from './pages/Marche'
import { PageModeles } from './pages/Modeles'
import { PageMotos } from './pages/Motos'
import { PageCarteGrise } from './pages/CarteGrise'
import { PageMethode } from './pages/Methode'
import { PageReglages } from './pages/Reglages'

type Lien = { vers: string; libelle: string; icone: typeof Search; raccourci?: string; teinte?: string }
const NAVIGATION: { groupe: string | null; liens: Lien[] }[] = [
  { groupe: null, liens: [
    { vers: '/', libelle: 'Tableau de bord', icone: LayoutDashboard, raccourci: '⌘1', teinte: '#0a84ff' },
    { vers: '/rechercher', libelle: 'Rechercher', icone: Search, raccourci: '⌘2', teinte: '#bf5af2' }
  ] },
  { groupe: 'Marché', liens: [
    { vers: '/annonces', libelle: 'Base d’annonces', icone: Database, raccourci: '⌘3', teinte: '#ff9f0a' },
    { vers: '/marche', libelle: 'Prix du marché', icone: LineChart, teinte: '#5e5ce6' },
    { vers: '/modeles', libelle: 'Modèles', icone: Layers, raccourci: '⌘4', teinte: '#30b0c7' }
  ] },
  { groupe: 'Affaires', liens: [
    { vers: '/motos', libelle: 'Nos motos', icone: Bike, raccourci: '⌘5', teinte: '#34c759' },
    { vers: '/carte-grise', libelle: 'Carte grise', icone: ReceiptEuro, teinte: '#ff375f' }
  ] },
  { groupe: 'Guide', liens: [{ vers: '/methode', libelle: 'Méthode', icone: BookOpen, teinte: '#ac8e68' }] }
]
const RACCOURCIS: Record<string, string> = { '1': '/', '2': '/rechercher', '3': '/annonces', '4': '/modeles', '5': '/motos', ',': '/reglages' }

export function App() {
  const naviguer = useNavigate()
  const { membres, moi, modeles, session } = useEquipe()
  const { afficher } = useToast()
  const [palette, setPalette] = useState(false)
  const [version, setVersion] = useState('')
  const [mac, setMac] = useState(true)

  useEffect(() => {
    void av().version().then(setVersion)
    void av().plateforme().then((p) => setMac(p === 'darwin'))
  }, [])
  useEffect(() => av().surNavigation((route) => (route === '#palette' ? setPalette(true) : naviguer(route))), [naviguer])
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey)) return
      if (e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPalette((p) => !p)
      } else if (RACCOURCIS[e.key]) {
        e.preventDefault()
        naviguer(RACCOURCIS[e.key])
      }
    }
    window.addEventListener('keydown', f)
    return () => window.removeEventListener('keydown', f)
  }, [naviguer])

  // Annonce lue dans la fenêtre Leboncoin / AutoScout24 : enregistrée dans la base commune
  useEffect(
    () =>
      av().surAnnonceLue(async (id, a) => {
        const v = validerAnnonceLue(a)
        if (v.prix === null) return void av().marcheStatut(id, 'Prix illisible : ouvrez l’annonce elle-même (pas la liste des résultats).', false)
        try {
          const m = modeleDepuisTitre(modeles, a.titre)
          const r = await enregistrerAnnonce({ titre: (a.titre || 'Annonce sans titre').slice(0, 140), site: a.site, url: a.url, prix: v.prix, annee: v.annee, km: v.km, ville: a.ville, modele_id: m?.id ?? null })
          const resume = [r.annonce.annee, r.annonce.km !== null ? km(r.annonce.km) : null, euros(r.annonce.prix)].filter(Boolean).join(' · ')
          const texte = r.deja
            ? r.ancienPrix !== null && r.ancienPrix !== r.annonce.prix ? `Déjà connue : nouveau prix ${euros(r.annonce.prix)} (avant ${euros(r.ancienPrix)})` : `Déjà dans la base, vérifiée aujourd’hui · ${resume}`
            : `Enregistrée${m ? ` (${m.nom})` : ''} · ${resume}${v.manque.length ? ` · à compléter : ${v.manque.join(', ')}` : ''}`
          void av().marcheStatut(id, texte, true)
        } catch (e) {
          void av().marcheStatut(id, (e as Error).message, false)
        }
      }),
    [modeles]
  )

  // Sauvegarde automatique sur cet ordinateur : une par jour au plus
  useEffect(() => {
    const verifier = async () => {
      try {
        const { liste } = await av().sauvegardes()
        if (liste[0] && Date.now() - new Date(liste[0].date).getTime() < 20 * 3600_000) return
        await av().ecrireSauvegarde(JSON.stringify(await exporterTout()), 'auto')
      } catch (e) {
        afficher('erreur', `Sauvegarde automatique impossible : ${(e as Error).message}`)
      }
    }
    void verifier()
    const t = setInterval(verifier, 3 * 3600_000)
    return () => clearInterval(t)
  }, [afficher])

  useEffect(() => av().surMiseAJour((v) => afficher('info', `La version ${v} est prête.`, { libelle: 'Redémarrer', faire: () => void av().installerMiseAJour() })), [afficher])

  const autres = membres.filter((m) => m.email !== moi?.email)
  return (
    <div className="flex h-full">
      <aside className={cx('zone-glisser flex w-[236px] shrink-0 flex-col border-r border-ligne bg-[var(--barre)]', mac ? 'pt-[46px]' : 'pt-4')}>
        <div className="mb-3 flex items-center gap-2.5 px-5">
          <span className="flex size-8 items-center justify-center rounded-[10px] bg-gradient-to-br from-[#ff9f0a] to-[#ff375f] text-white shadow-sm"><Bike size={18} /></span>
          <div className="leading-tight">
            <p className="text-[14px] font-semibold">Achat-Vente</p>
            <p className="text-[11px] text-texte-3">Motos d’occasion</p>
          </div>
        </div>
        <div className="px-3">
          <button onClick={() => setPalette(true)} className="flex h-8 w-full items-center gap-2 rounded-[10px] bg-black/5 px-2.5 text-[13px] text-texte-3 transition-colors hover:bg-black/8 dark:bg-white/7 dark:hover:bg-white/10">
            <Search size={14} />
            <span className="flex-1 text-left">Rechercher</span>
            <kbd className="font-sans text-[11px]">{mac ? '⌘K' : 'Ctrl K'}</kbd>
          </button>
        </div>
        <nav className="mt-2 flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto px-3 pb-2">
          {NAVIGATION.map((g) => (
            <div key={g.groupe ?? 'accueil'} className="flex flex-col gap-0.5">
              {g.groupe && <p className="mt-2.5 mb-0.5 px-2.5 text-[11px] font-semibold text-texte-3">{g.groupe}</p>}
              {g.liens.map((n) => <LienNav key={n.vers} {...n} raccourci={mac ? n.raccourci : n.raccourci?.replace('⌘', 'Ctrl ')} />)}
            </div>
          ))}
        </nav>
        <div className="border-t border-ligne px-3 pt-2 pb-4">
          <LienNav vers="/reglages" libelle="Réglages" icone={Settings} raccourci={mac ? '⌘,' : undefined} teinte="#8e8e93" />
          <div className="mt-2 flex items-center gap-2 px-2.5">
            <Avatar email={session?.user.email} nom={moi?.nom} />
            <span className="min-w-0 flex-1 truncate text-[12px] text-texte-2">{moi?.nom ?? session?.user.email}</span>
            <span className="flex -space-x-1.5">{autres.map((m) => <span key={m.email} className="rounded-full ring-2 ring-[var(--barre)]"><Avatar email={m.email} nom={m.nom} taille={20} /></span>)}</span>
          </div>
          <p className="mt-2 px-2.5 text-[11px] text-texte-3">Achat-Vente · version {version}</p>
        </div>
      </aside>
      <main className="fond-halo relative min-w-0 flex-1 overflow-y-auto bg-fond">
        <Contenu />
      </main>
      <Palette ouverte={palette} onFermer={() => setPalette(false)} />
    </div>
  )
}

function Contenu() {
  const lieu = useLocation()
  return (
    <div key={lieu.pathname} className="anim-page min-h-full">
      <Routes>
        <Route path="/" element={<PageTableauDeBord />} />
        <Route path="/rechercher" element={<PageRechercher />} />
        <Route path="/modeles" element={<PageModeles />} />
        <Route path="/modeles/:id" element={<PageFicheModele />} />
        <Route path="/annonces" element={<PageAnnonces />} />
        <Route path="/marche" element={<PageMarche />} />
        <Route path="/motos" element={<PageMotos />} />
        <Route path="/carte-grise" element={<PageCarteGrise />} />
        <Route path="/methode" element={<PageMethode />} />
        <Route path="/reglages" element={<PageReglages />} />
      </Routes>
    </div>
  )
}

function LienNav({ vers, libelle, icone: Icone, raccourci, teinte = '#0a84ff' }: Lien) {
  const { pathname } = useLocation()
  const rubrique = vers !== '/' && pathname.startsWith(`${vers}/`)
  return (
    <NavLink
      to={vers}
      end={vers === '/'}
      className={({ isActive }) => cx('lien-nav group flex h-[28px] shrink-0 items-center gap-2.5 rounded-[9px] px-2.5 text-[13.5px]', isActive || rubrique ? 'actif font-medium text-texte' : 'text-texte-2 hover:bg-black/4 dark:hover:bg-white/5')}
      style={{ '--teinte': teinte } as CSSProperties}
    >
      <Icone size={16} className="icone-nav" />
      <span className="flex-1">{libelle}</span>
      {raccourci && <span className="text-[11px] text-texte-3 opacity-0 transition-opacity group-hover:opacity-100">{raccourci}</span>}
    </NavLink>
  )
}

